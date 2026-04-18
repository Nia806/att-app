import { useState, useEffect } from 'react';
import { assignmentApi } from '../../api/assignments.js';

export default function MyAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [selected, setSelected] = useState(null);
  const [submission, setSubmission] = useState(null);
  const [textContent, setTextContent] = useState('');
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState('');

  useEffect(() => { assignmentApi.getAll().then(r => setAssignments(r.data)); }, []);

  const viewSubmission = async (a) => {
    setSelected(a);
    try {
      const r = await assignmentApi.getMySubmission(a.id);
      setSubmission(r.data);
    } catch { setSubmission(null); }
  };

  const submit = async () => {
    const fd = new FormData();
    if (textContent) fd.append('textContent', textContent);
    if (file) fd.append('file', file);
    try {
      await assignmentApi.submit(selected.id, fd);
      setMsg('Submitted!'); viewSubmission(selected);
    } catch (err) { setMsg(err.response?.data?.message || 'Failed'); }
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header"><h1 className="page-title">My Assignments</h1></div>
      {msg && <div className="alert alert-success">{msg}<button onClick={() => setMsg('')} style={{ marginLeft: 'auto', background: 'none' }}>✕</button></div>}
      <div className="stats-grid">
        {assignments.map(a => {
          const isPast = new Date(a.dueDate) < new Date();
          return (
            <div className="card" key={a.id}>
              <h3 style={{ fontWeight: 700 }}>{a.title}</h3>
              <p style={{ color: 'var(--color-gray-500)', fontSize: '0.875rem' }}>{a.batch?.name} · {a.teacher?.fullName}</p>
              <p style={{ fontSize: '0.8125rem', marginTop: '0.5rem' }}>Max Marks: {a.maxMarks}</p>
              <p style={{ fontSize: '0.8125rem', color: isPast ? 'var(--color-danger)' : 'var(--color-gray-600)' }}>Due: {new Date(a.dueDate).toLocaleDateString()}</p>
              <button className="btn btn-outline btn-sm" style={{ marginTop: '0.75rem' }} onClick={() => viewSubmission(a)}>
                {isPast ? 'View' : 'Submit'}
              </button>
            </div>
          );
        })}
        {!assignments.length && <div className="empty-state"><div className="empty-state-icon">📝</div><div className="empty-state-text">No assignments yet</div></div>}
      </div>
      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal-content" style={{ maxWidth: 600 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h2>{selected.title}</h2><button className="modal-close" onClick={() => setSelected(null)}>✕</button></div>
            <div className="modal-body">
              {selected.description && <p style={{ color: 'var(--color-gray-600)', marginBottom: '1rem' }}>{selected.description}</p>}
              {submission ? (
                <div>
                  <div className="alert alert-info">Submitted on {new Date(submission.submittedAt).toLocaleString()}</div>
                  {submission.textContent && <div className="card" style={{ marginBottom: '1rem' }}><p>{submission.textContent}</p></div>}
                  {submission.fileName && <p>📎 {submission.fileName}</p>}
                  {submission.marks !== null && submission.marks !== undefined && (
                    <div className="card" style={{ background: 'var(--color-success-light)', borderColor: 'var(--color-success)' }}>
                      <p style={{ fontWeight: 700 }}>Grade: {submission.marks}/{selected.maxMarks}</p>
                      {submission.remarks && <p style={{ color: 'var(--color-gray-600)', marginTop: '0.25rem' }}>{submission.remarks}</p>}
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <div className="form-group">
                    <label className="form-label">Text Submission</label>
                    <textarea className="form-input form-textarea" value={textContent} onChange={e => setTextContent(e.target.value)} placeholder="Write your answer..." />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Or Upload File</label>
                    <input type="file" onChange={e => setFile(e.target.files[0])} />
                  </div>
                  <button className="btn btn-primary" style={{ width: '100%' }} onClick={submit} disabled={new Date(selected.dueDate) < new Date()}>Submit</button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
