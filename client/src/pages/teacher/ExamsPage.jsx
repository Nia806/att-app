import { useState, useEffect } from 'react';
import { examApi } from '../../api/exams.js';
import api from '../../api/axios.js';

export default function ExamsPage() {
  const [batches, setBatches] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState('');
  const [exams, setExams] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: '', subject: '', examDate: '', maxMarks: 100 });
  const [marksView, setMarksView] = useState(null);
  const [marks, setMarks] = useState([]);
  const [students, setStudents] = useState([]);
  const [marksInput, setMarksInput] = useState({});
  const [msg, setMsg] = useState('');

  useEffect(() => { api.get('/batches').then(r => setBatches(r.data)); }, []);
  useEffect(() => { if (selectedBatch) loadExams(); }, [selectedBatch]);

  const loadExams = () => examApi.getAll(selectedBatch).then(r => setExams(r.data));

  const create = async (e) => {
    e.preventDefault();
    try {
      await examApi.create({ ...form, batchId: selectedBatch, maxMarks: +form.maxMarks });
      setShowCreate(false); loadExams(); setMsg('Exam created');
    } catch (err) { setMsg(err.response?.data?.message || 'Failed'); }
  };

  const openMarks = async (exam) => {
    setMarksView(exam);
    const [marksRes, studentsRes] = await Promise.all([
      examApi.getExamMarks(exam.id), api.get(`/batches/${exam.batchId}/students`)
    ]);
    setMarks(marksRes.data.marks || []);
    setStudents(studentsRes.data);
    const init = {};
    (marksRes.data.marks || []).forEach(m => { init[m.studentId] = { marksObtained: m.marksObtained, remarks: m.remarks || '' }; });
    setMarksInput(init);
  };

  const saveMarks = async () => {
    const entries = Object.entries(marksInput).filter(([, v]) => v.marksObtained !== '' && v.marksObtained !== undefined).map(([studentId, v]) => ({ studentId, marksObtained: +v.marksObtained, remarks: v.remarks }));
    if (!entries.length) return;
    try {
      await examApi.bulkEnterMarks(marksView.id, entries);
      setMsg('Marks saved!'); openMarks(marksView);
    } catch (err) { setMsg(err.response?.data?.message || 'Failed'); }
  };

  const publish = async (id) => { await examApi.publishMarks(id); setMsg('Published!'); loadExams(); };
  const reopen = async (id) => { await examApi.reopenExam(id); setMsg('Reopened'); loadExams(); };

  return (
    <div className="animate-fade-in">
      <div className="page-header"><h1 className="page-title">Examinations</h1></div>
      {msg && <div className="alert alert-success">{msg}<button onClick={() => setMsg('')} style={{ marginLeft: 'auto', background: 'none' }}>✕</button></div>}
      <div className="toolbar">
        <select className="form-select" value={selectedBatch} onChange={e => setSelectedBatch(e.target.value)}>
          <option value="">Select Batch</option>{batches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
        <button className="btn btn-primary btn-sm" onClick={() => setShowCreate(!showCreate)} disabled={!selectedBatch}>+ New Exam</button>
      </div>
      {showCreate && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <form onSubmit={create}>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Exam Name</label><input className="form-input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required /></div>
              <div className="form-group"><label className="form-label">Subject</label><input className="form-input" value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} required /></div>
            </div>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Date</label><input type="datetime-local" className="form-input" onChange={e => setForm({...form, examDate: new Date(e.target.value).toISOString()})} required /></div>
              <div className="form-group"><label className="form-label">Max Marks</label><input type="number" className="form-input" value={form.maxMarks} onChange={e => setForm({...form, maxMarks: e.target.value})} required /></div>
            </div>
            <button type="submit" className="btn btn-primary">Create Exam</button>
          </form>
        </div>
      )}
      <div className="stats-grid">
        {exams.map(ex => (
          <div className="card" key={ex.id}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <div><h3 style={{ fontWeight: 700 }}>{ex.name}</h3><p style={{ color: 'var(--color-gray-500)', fontSize: '0.875rem' }}>{ex.subject}</p></div>
              <span className={`badge badge-${ex.isPublished ? 'success' : 'warning'}`}>{ex.isPublished ? 'Published' : 'Draft'}</span>
            </div>
            <p style={{ fontSize: '0.8125rem', margin: '0.5rem 0' }}>Max: {ex.maxMarks} · {new Date(ex.examDate).toLocaleDateString()}</p>
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
              <button className="btn btn-outline btn-sm" onClick={() => openMarks(ex)}>Enter Marks</button>
              {!ex.isPublished && <button className="btn btn-primary btn-sm" onClick={() => publish(ex.id)}>Publish</button>}
              {ex.isPublished && <button className="btn btn-sm btn-danger" onClick={() => reopen(ex.id)}>Reopen</button>}
            </div>
          </div>
        ))}
      </div>
      {marksView && (
        <div className="modal-overlay" onClick={() => setMarksView(null)}>
          <div className="modal-content" style={{ maxWidth: 700 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h2>Marks — {marksView.name}</h2><button className="modal-close" onClick={() => setMarksView(null)}>✕</button></div>
            <div className="modal-body">
              <div className="table-container">
                <table className="table">
                  <thead><tr><th>Student</th><th>Enrollment</th><th>Marks/{marksView.maxMarks}</th><th>Remarks</th></tr></thead>
                  <tbody>
                    {students.map(s => (
                      <tr key={s.id}>
                        <td>{s.fullName}</td><td>{s.enrollmentNumber}</td>
                        <td><input type="number" className="form-input" style={{ width: 70, padding: '0.25rem' }} value={marksInput[s.id]?.marksObtained ?? ''} onChange={e => setMarksInput({...marksInput, [s.id]: {...marksInput[s.id], marksObtained: e.target.value}})} max={marksView.maxMarks} /></td>
                        <td><input className="form-input" style={{ width: 120, padding: '0.25rem' }} placeholder="Remarks" value={marksInput[s.id]?.remarks ?? ''} onChange={e => setMarksInput({...marksInput, [s.id]: {...marksInput[s.id], remarks: e.target.value}})} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button className="btn btn-primary" style={{ marginTop: '1rem', width: '100%' }} onClick={saveMarks}>Save All Marks</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
