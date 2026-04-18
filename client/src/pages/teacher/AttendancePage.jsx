import { useState, useEffect } from 'react';
import { attendanceApi } from '../../api/attendance.js';
import { useSocket } from '../../hooks/useSocket.js';
import api from '../../api/axios.js';

export default function AttendancePage() {
  const [batches, setBatches] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState('');
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [records, setRecords] = useState([]);
  const [liveCount, setLiveCount] = useState({ presentCount: 0, totalStudents: 0 });
  const [msg, setMsg] = useState('');
  const { joinSession, leaveSession, onAttendanceCount, connected } = useSocket();

  useEffect(() => { api.get('/batches').then(r => setBatches(r.data)); }, []);
  useEffect(() => { if (selectedBatch) attendanceApi.getSessions(selectedBatch).then(r => setSessions(r.data)); }, [selectedBatch]);

  useEffect(() => {
    if (!activeSession) return;
    const unsub = onAttendanceCount((data) => {
      if (data.sessionId === activeSession.id) setLiveCount(data);
    });
    joinSession(activeSession.id);
    loadRecords(activeSession.id);
    return () => { leaveSession(activeSession.id); unsub?.(); };
  }, [activeSession]);

  const loadRecords = async (id) => {
    const r = await attendanceApi.getSessionRecords(id);
    setRecords(r.data.records || []);
    setLiveCount({ presentCount: r.data.records?.filter(x => x.status === 'PRESENT').length || 0, totalStudents: r.data.records?.length || 0 });
  };

  const createSession = async () => {
    if (!selectedBatch) return;
    try {
      const r = await attendanceApi.createSession({ batchId: selectedBatch });
      setSessions([r.data.session, ...sessions]);
      setMsg('Session created');
    } catch (err) { setMsg(err.response?.data?.message || 'Failed'); }
  };

  const startSession = async (id) => {
    await attendanceApi.startSession(id);
    const r = await attendanceApi.getSessions(selectedBatch);
    setSessions(r.data);
    setActiveSession(r.data.find(s => s.id === id));
  };

  const stopSession = async (id) => {
    await attendanceApi.stopSession(id);
    const r = await attendanceApi.getSessions(selectedBatch);
    setSessions(r.data);
    setActiveSession(null);
  };

  const correctRecord = async (recordId, status) => {
    const reason = prompt('Correction reason:');
    if (!reason) return;
    await attendanceApi.correctRecord(recordId, { status, correctionReason: reason });
    loadRecords(activeSession.id);
  };

  const exportCSV = async (id) => {
    const r = await attendanceApi.exportCSV(id);
    const url = URL.createObjectURL(new Blob([r.data]));
    const a = document.createElement('a'); a.href = url; a.download = 'attendance.csv'; a.click();
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header"><h1 className="page-title">Attendance Management</h1></div>
      {msg && <div className="alert alert-info">{msg}</div>}
      <div className="toolbar">
        <div className="toolbar-group">
          <select className="form-select" value={selectedBatch} onChange={e => setSelectedBatch(e.target.value)}>
            <option value="">Select Batch</option>
            {batches.map(b => <option key={b.id} value={b.id}>{b.name} (Y{b.year} S{b.semester})</option>)}
          </select>
        </div>
        <button className="btn btn-primary btn-sm" onClick={createSession} disabled={!selectedBatch}>+ New Session</button>
      </div>

      {activeSession && (
        <div className="card" style={{ marginBottom: '1.5rem', borderColor: 'var(--color-accent)' }}>
          <div className="card-header">
            <div>
              <span className="live-indicator"><span className="live-dot"></span> Live Session</span>
              {connected && <span className="badge badge-success" style={{ marginLeft: '0.5rem' }}>Connected</span>}
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn btn-sm btn-outline" onClick={() => exportCSV(activeSession.id)}>Export CSV</button>
              {activeSession.status === 'STARTED' && <button className="btn btn-sm btn-danger" onClick={() => stopSession(activeSession.id)}>Stop</button>}
            </div>
          </div>
          <div className="stats-grid" style={{ marginBottom: '1rem' }}>
            <div className="stat-card"><div className="stat-label">Present</div><div className="stat-value" style={{ color: 'var(--color-success)' }}>{liveCount.presentCount}</div></div>
            <div className="stat-card"><div className="stat-label">Total</div><div className="stat-value">{liveCount.totalStudents}</div></div>
          </div>
          <div className="table-container">
            <table className="table">
              <thead><tr><th>Student</th><th>Enrollment #</th><th>Status</th><th>Marked At</th><th>Actions</th></tr></thead>
              <tbody>
                {records.map(r => (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 600 }}>{r.student.fullName}</td>
                    <td>{r.student.enrollmentNumber}</td>
                    <td><span className={`badge badge-${r.status === 'PRESENT' ? 'success' : r.status === 'PROXY' ? 'warning' : 'danger'}`}>{r.status}</span></td>
                    <td style={{ fontSize: '0.8125rem' }}>{new Date(r.markedAt).toLocaleTimeString()}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.25rem' }}>
                        {r.status !== 'PRESENT' && <button className="btn btn-sm btn-outline" onClick={() => correctRecord(r.id, 'PRESENT')}>✓</button>}
                        {r.status !== 'ABSENT' && <button className="btn btn-sm btn-outline" onClick={() => correctRecord(r.id, 'ABSENT')}>✗</button>}
                        {r.status !== 'PROXY' && <button className="btn btn-sm btn-outline" onClick={() => correctRecord(r.id, 'PROXY')}>⚠</button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="table-container">
        <table className="table">
          <thead><tr><th>Date</th><th>Status</th><th>Records</th><th>Actions</th></tr></thead>
          <tbody>
            {sessions.map(s => (
              <tr key={s.id}>
                <td>{new Date(s.date).toLocaleDateString()}</td>
                <td><span className={`badge badge-${s.status === 'STARTED' ? 'success' : s.status === 'CREATED' ? 'info' : 'warning'}`}>{s.status}</span></td>
                <td>{s._count?.records || 0}</td>
                <td>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {s.status === 'CREATED' && <button className="btn btn-sm btn-primary" onClick={() => startSession(s.id)}>Start</button>}
                    {s.status === 'STARTED' && <button className="btn btn-sm btn-primary" onClick={() => setActiveSession(s)}>View Live</button>}
                    <button className="btn btn-sm btn-outline" onClick={() => { setActiveSession(s); loadRecords(s.id); }}>Records</button>
                    <button className="btn btn-sm btn-outline" onClick={() => exportCSV(s.id)}>CSV</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
