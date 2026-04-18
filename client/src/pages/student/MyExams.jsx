import { useState, useEffect } from 'react';
import { examApi } from '../../api/exams.js';

export default function MyExams() {
  const [exams, setExams] = useState([]);
  const [selected, setSelected] = useState(null);
  const [result, setResult] = useState(null);

  useEffect(() => { examApi.getAll().then(r => setExams(r.data)); }, []);

  const viewMarks = async (exam) => {
    setSelected(exam);
    try {
      const r = await examApi.getMyMarks(exam.id);
      setResult(r.data);
    } catch { setResult(null); }
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header"><h1 className="page-title">My Exams</h1></div>
      <div className="stats-grid">
        {exams.map(ex => (
          <div className="card" key={ex.id}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <div><h3 style={{ fontWeight: 700 }}>{ex.name}</h3><p style={{ color: 'var(--color-gray-500)', fontSize: '0.875rem' }}>{ex.subject}</p></div>
              <span className={`badge badge-${ex.isPublished ? 'success' : 'warning'}`}>{ex.isPublished ? 'Published' : 'Pending'}</span>
            </div>
            <p style={{ fontSize: '0.8125rem', margin: '0.5rem 0' }}>Max: {ex.maxMarks} · {new Date(ex.examDate).toLocaleDateString()}</p>
            <button className="btn btn-outline btn-sm" style={{ marginTop: '0.5rem' }} onClick={() => viewMarks(ex)} disabled={!ex.isPublished}>
              {ex.isPublished ? 'View Marks' : 'Not Published'}
            </button>
          </div>
        ))}
        {!exams.length && <div className="empty-state"><div className="empty-state-icon">🏆</div><div className="empty-state-text">No exams yet</div></div>}
      </div>
      {selected && result && (
        <div className="modal-overlay" onClick={() => { setSelected(null); setResult(null); }}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h2>{selected.name}</h2><button className="modal-close" onClick={() => { setSelected(null); setResult(null); }}>✕</button></div>
            <div className="modal-body">
              {result.marks ? (
                <div>
                  <div className="stats-grid" style={{ marginBottom: '1rem' }}>
                    <div className="stat-card" style={{ textAlign: 'center' }}>
                      <div className="stat-label">Marks</div>
                      <div className="stat-value">{result.marks.marksObtained}/{result.exam.maxMarks}</div>
                    </div>
                    <div className="stat-card" style={{ textAlign: 'center' }}>
                      <div className="stat-label">Percentage</div>
                      <div className="stat-value">{result.marks.percentage}%</div>
                    </div>
                    <div className="stat-card" style={{ textAlign: 'center' }}>
                      <div className="stat-label">Grade</div>
                      <div className="stat-value" style={{ color: result.marks.grade === 'F' ? 'var(--color-danger)' : 'var(--color-success)' }}>{result.marks.grade}</div>
                    </div>
                  </div>
                  {result.marks.remarks && <div className="alert alert-info">Remarks: {result.marks.remarks}</div>}
                </div>
              ) : (
                <div className="alert alert-info">{result.message || 'No marks available'}</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
