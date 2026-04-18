import { useState, useEffect } from 'react';
import api from '../../api/axios.js';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ users: 0, batches: 0, sessions: 0 });

  useEffect(() => {
    async function load() {
      try {
        const [usersRes, batchesRes] = await Promise.all([
          api.get('/users?limit=1'), api.get('/batches'),
        ]);
        setStats({ users: usersRes.data.total || 0, batches: batchesRes.data.length || 0 });
      } catch {}
    }
    load();
  }, []);

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Admin Dashboard</h1>
        <p className="page-subtitle">System overview and management</p>
      </div>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--color-accent-subtle)', color: 'var(--color-accent)' }}>👥</div>
          <div className="stat-label">Total Users</div>
          <div className="stat-value">{stats.users}</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--color-info-light)', color: 'var(--color-info)' }}>📚</div>
          <div className="stat-label">Total Batches</div>
          <div className="stat-value">{stats.batches}</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--color-success-light)', color: 'var(--color-success)' }}>🔒</div>
          <div className="stat-label">Security</div>
          <div className="stat-value" style={{ fontSize: '1.25rem' }}>Active</div>
        </div>
      </div>
    </div>
  );
}
