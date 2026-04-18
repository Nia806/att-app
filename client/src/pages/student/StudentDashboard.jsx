import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../api/axios.js';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [batches, setBatches] = useState([]);

  useEffect(() => { api.get('/batches').then(r => setBatches(r.data)).catch(() => {}); }, []);

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Student Dashboard</h1>
        <p className="page-subtitle">Welcome, {user?.fullName}</p>
      </div>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--color-accent-subtle)', color: 'var(--color-accent)' }}>📚</div>
          <div className="stat-label">Enrolled Batches</div>
          <div className="stat-value">{batches.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--color-info-light)', color: 'var(--color-info)' }}>🆔</div>
          <div className="stat-label">Enrollment #</div>
          <div className="stat-value" style={{ fontSize: '1.25rem' }}>{user?.enrollmentNumber}</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--color-success-light)', color: 'var(--color-success)' }}>✅</div>
          <div className="stat-label">Status</div>
          <div className="stat-value" style={{ fontSize: '1.25rem' }}>Active</div>
        </div>
      </div>
      <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem' }}>My Batches</h2>
      <div className="stats-grid">
        {batches.map(b => (
          <div className="card" key={b.id}>
            <h3 style={{ fontWeight: 700 }}>{b.name}</h3>
            <p style={{ color: 'var(--color-gray-500)', fontSize: '0.875rem' }}>Year {b.year} · Semester {b.semester}</p>
          </div>
        ))}
        {!batches.length && <div className="empty-state"><div className="empty-state-icon">📚</div><div className="empty-state-text">Not enrolled in any batch yet</div></div>}
      </div>
    </div>
  );
}
