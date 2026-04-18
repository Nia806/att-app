import { useState, useEffect } from 'react';
import api from '../../api/axios.js';
import { useAuth } from '../../context/AuthContext.jsx';

export default function TeacherDashboard() {
  const { user } = useAuth();
  const [batches, setBatches] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: '', year: new Date().getFullYear(), semester: 1 });
  const [msg, setMsg] = useState('');
  const [file, setFile] = useState(null);
  const [enrollBatchId, setEnrollBatchId] = useState(null);

  useEffect(() => { api.get('/batches').then(r => setBatches(r.data)).catch(() => {}); }, []);

  const createBatch = async (e) => {
    e.preventDefault();
    try {
      await api.post('/batches', form);
      setMsg('Batch created!');
      setShowCreate(false);
      const r = await api.get('/batches'); setBatches(r.data);
    } catch (err) { setMsg(err.response?.data?.message || 'Failed'); }
  };

  const uploadRoster = async (batchId) => {
    if (!file) return;
    const fd = new FormData(); fd.append('roster', file);
    try {
      const res = await api.post(`/batches/${batchId}/enroll`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setMsg(`Enrolled: ${res.data.enrolled}, Skipped: ${res.data.skipped}`);
      setEnrollBatchId(null); setFile(null);
      const r = await api.get('/batches'); setBatches(r.data);
    } catch (err) { setMsg(err.response?.data?.message || 'Upload failed'); }
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Teacher Dashboard</h1>
        <p className="page-subtitle">Welcome, {user?.fullName}</p>
      </div>
      {msg && <div className="alert alert-success">{msg}<button onClick={() => setMsg('')} style={{ marginLeft: 'auto', background: 'none', fontSize: '1rem' }}>✕</button></div>}
      <div className="toolbar">
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>My Batches</h2>
        <button className="btn btn-primary btn-sm" onClick={() => setShowCreate(!showCreate)}>+ New Batch</button>
      </div>
      {showCreate && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <form onSubmit={createBatch} style={{ display: 'flex', gap: '1rem', alignItems: 'end', flexWrap: 'wrap' }}>
            <div className="form-group" style={{ marginBottom: 0, flex: 1 }}><label className="form-label">Name</label><input className="form-input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required /></div>
            <div className="form-group" style={{ marginBottom: 0 }}><label className="form-label">Year</label><input type="number" className="form-input" value={form.year} onChange={e => setForm({...form, year: +e.target.value})} /></div>
            <div className="form-group" style={{ marginBottom: 0 }}><label className="form-label">Semester</label><input type="number" className="form-input" min={1} max={8} value={form.semester} onChange={e => setForm({...form, semester: +e.target.value})} /></div>
            <button type="submit" className="btn btn-primary btn-sm">Create</button>
          </form>
        </div>
      )}
      <div className="stats-grid">
        {batches.map(b => (
          <div className="card" key={b.id}>
            <h3 style={{ fontWeight: 700, marginBottom: '0.5rem' }}>{b.name}</h3>
            <p style={{ color: 'var(--color-gray-500)', fontSize: '0.875rem' }}>Year {b.year} · Semester {b.semester}</p>
            <p style={{ fontSize: '0.875rem', margin: '0.5rem 0' }}><strong>{b._count?.enrollments || 0}</strong> students enrolled</p>
            {enrollBatchId === b.id ? (
              <div style={{ marginTop: '0.75rem' }}>
                <input type="file" accept=".xlsx,.xls" onChange={e => setFile(e.target.files[0])} style={{ fontSize: '0.8125rem' }} />
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                  <button className="btn btn-primary btn-sm" onClick={() => uploadRoster(b.id)} disabled={!file}>Upload</button>
                  <button className="btn btn-outline btn-sm" onClick={() => setEnrollBatchId(null)}>Cancel</button>
                </div>
              </div>
            ) : (
              <button className="btn btn-outline btn-sm" style={{ marginTop: '0.75rem' }} onClick={() => setEnrollBatchId(b.id)}>Upload Roster</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
