import { useState, useEffect } from 'react';
import { assignmentApi } from '../../api/assignments.js';
import api from '../../api/axios.js';

export default function AssignmentsPage() {
  const [batches, setBatches] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState('');
  const [assignments, setAssignments] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', dueDate: '', maxMarks: 100 });
  const [viewSubs, setViewSubs] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [grading, setGrading] = useState({});
  const [msg, setMsg] = useState('');

  useEffect(() => { api.get('/batches').then(r => setBatches(r.data)); }, []);
  useEffect(() => { if (selectedBatch) loadAssignments(); }, [selectedBatch]);

  const loadAssignments = () => assignmentApi.getAll(selectedBatch).then(r => setAssignments(r.data));

  const create = async (e) => {
    e.preventDefault();
    try {
      await assignmentApi.create({ ...form, batchId: selectedBatch, maxMarks: +form.maxMarks });
      setShowCreate(false); loadAssignments(); setMsg('Assignment created');
    } catch (err) { setMsg(err.response?.data?.message || 'Failed'); }
  };

  const viewSubmissions = async (id) => {
    setViewSubs(id);
    const r = await assignmentApi.getSubmissions(id);
    setSubmissions(r.data);
  };

  const grade = async (subId) => {
    const g = grading[subId];
    if (!g?.marks && g?.marks !== 0) return;
    try {
      await assignmentApi.gradeSubmission(subId, { marks: +g.marks, remarks: g.remarks || '' });
      setMsg('Graded!'); viewSubmissions(viewSubs);
    } catch (err) { setMsg(err.response?.data?.message || 'Failed'); }
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header"><h1 className="page-title">Assignments</h1></div>
      {msg && <div className="alert alert-success">{msg}<button onClick={() => setMsg('')} style={{ marginLeft: 'auto', background: 'none' }}>✕</button></div>}
      <div className="toolbar">
        <select className="form-select" value={selectedBatch} onChange={e => setSelectedBatch(e.target.value)}>
          <option value="">Select Batch</option>
          {batches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
        <button className="btn btn-primary btn-sm" onClick={() => setShowCreate(!showCreate)} disabled={!selectedBatch}>+ New Assignment</button>
      </div>
      {showCreate && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <form onSubmit={create}>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Title</label><input className="form-input" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required /></div>
              <div className="form-group"><label className="form-label">Max Marks</label><input type="number" className="form-input" value={form.maxMarks} onChange={e => setForm({...form, maxMarks: e.target.value})} required /></div>
            </div>
            <div className="form-group"><label className="form-label">Description</label><textarea className="form-input form-textarea" value={form.description} onChange={e => setForm({...form, description: e.target.value})} /></div>
            <div className="form-group"><label className="form-label">Due Date</label><input type="datetime-local" className="form-input" value={form.dueDate} onChange={e => setForm({...form, dueDate: new Date(e.target.value).toISOString()})} required /></div>
            <button type="submit" className="btn btn-primary">Create Assignment</button>
          </form>
        </div>
      )}
      <div className="stats-grid">
        {assignments.map(a => (
          <div className="card" key={a.id}>
            <h3 style={{ fontWeight: 700 }}>{a.title}</h3>
            <p style={{ color: 'var(--color-gray-500)', fontSize: '0.875rem', margin: '0.5rem 0' }}>{a.batch?.name} · Max: {a.maxMarks}</p>
            <p style={{ fontSize: '0.8125rem', color: new Date(a.dueDate) < new Date() ? 'var(--color-danger)' : 'var(--color-gray-600)' }}>Due: {new Date(a.dueDate).toLocaleDateString()}</p>
            <p style={{ fontSize: '0.875rem', margin: '0.5rem 0' }}>{a._count?.submissions || 0} submissions</p>
            <button className="btn btn-outline btn-sm" onClick={() => viewSubmissions(a.id)}>View Submissions</button>
          </div>
        ))}
      </div>
      {viewSubs && (
        <div className="modal-overlay" onClick={() => setViewSubs(null)}>
          <div className="modal-content" style={{ maxWidth: 700 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h2>Submissions</h2><button className="modal-close" onClick={() => setViewSubs(null)}>✕</button></div>
            <div className="modal-body">
              <div className="table-container">
                <table className="table">
                  <thead><tr><th>Student</th><th>Submitted</th><th>Type</th><th>Marks</th><th>Grade</th></tr></thead>
                  <tbody>
                    {submissions.map(s => (
                      <tr key={s.id}>
                        <td>{s.student.fullName}</td>
                        <td style={{ fontSize: '0.8125rem' }}>{new Date(s.submittedAt).toLocaleDateString()}</td>
                        <td>{s.filePath ? '📎 File' : '📝 Text'}</td>
                        <td>
                          <input type="number" className="form-input" style={{ width: 70, padding: '0.25rem 0.5rem' }} value={grading[s.id]?.marks ?? s.marks ?? ''} onChange={e => setGrading({...grading, [s.id]: {...grading[s.id], marks: e.target.value}})} />
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.25rem' }}>
                            <input className="form-input" style={{ width: 100, padding: '0.25rem 0.5rem' }} placeholder="Remarks" value={grading[s.id]?.remarks ?? s.remarks ?? ''} onChange={e => setGrading({...grading, [s.id]: {...grading[s.id], remarks: e.target.value}})} />
                            <button className="btn btn-primary btn-sm" onClick={() => grade(s.id)}>Save</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
