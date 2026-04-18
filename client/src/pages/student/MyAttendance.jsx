import { useState, useEffect } from 'react';
import { attendanceApi } from '../../api/attendance.js';
import { useSocket } from '../../hooks/useSocket.js';
import api from '../../api/axios.js';

export default function MyAttendance() {
  const [batches, setBatches] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState('');
  const [history, setHistory] = useState([]);
  const [activeSessions, setActiveSessions] = useState([]);
  const [msg, setMsg] = useState('');
  const { connected } = useSocket();

  useEffect(() => { api.get('/batches').then(r => setBatches(r.data)); }, []);
  useEffect(() => { loadData(); }, [selectedBatch]);

  const loadData = async () => {
    const r = await attendanceApi.getHistory(selectedBatch || undefined);
    setHistory(r.data);
  };

  const markPresent = async (sessionId) => {
    try {
      await attendanceApi.markAttendance(sessionId, { status: 'PRESENT' });
      setMsg('Attendance marked!'); loadData();
    } catch (err) { setMsg(err.response?.data?.message || 'Failed'); }
  };

  const total = history.length;
  const present = history.filter(h => h.status === 'PRESENT').length;
  const percentage = total ? ((present / total) * 100).toFixed(1) : 0;

  return (
    <div className="animate-fade-in">
      <div className="page-header"><h1 className="page-title">My Attendance</h1></div>
      {msg && <div className="alert alert-success">{msg}</div>}
      <div className="stats-grid">
        <div className="stat-card"><div className="stat-label">Total Sessions</div><div className="stat-value">{total}</div></div>
        <div className="stat-card"><div className="stat-label">Present</div><div className="stat-value" style={{ color: 'var(--color-success)' }}>{present}</div></div>
        <div className="stat-card"><div className="stat-label">Percentage</div><div className="stat-value">{percentage}%</div></div>
      </div>
      <div className="toolbar">
        <select className="form-select" value={selectedBatch} onChange={e => setSelectedBatch(e.target.value)}>
          <option value="">All Batches</option>{batches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
      </div>
      <div className="table-container">
        <table className="table">
          <thead><tr><th>Date</th><th>Batch</th><th>Teacher</th><th>Status</th><th>Session Status</th><th>Actions</th></tr></thead>
          <tbody>
            {history.map(h => (
              <tr key={h.id}>
                <td>{new Date(h.markedAt).toLocaleDateString()}</td>
                <td>{h.session.batch.name}</td>
                <td>{h.session.teacher.fullName}</td>
                <td><span className={`badge badge-${h.status === 'PRESENT' ? 'success' : h.status === 'PROXY' ? 'warning' : 'danger'}`}>{h.status}</span></td>
                <td><span className={`badge badge-${h.session.status === 'STARTED' ? 'success' : 'info'}`}>{h.session.status}</span></td>
                <td>{h.session.status === 'STARTED' && <button className="btn btn-primary btn-sm" onClick={() => markPresent(h.session.id)}>Mark Present</button>}</td>
              </tr>
            ))}
            {!history.length && <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--color-gray-400)' }}>No attendance records</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
