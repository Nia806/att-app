import { useState, useEffect } from 'react';
import api from '../../api/axios.js';

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await api.get('/audit-logs', { params: { page, limit: 30 } });
        setLogs(res.data.logs);
        setTotalPages(res.data.totalPages);
      } catch {} finally { setLoading(false); }
    })();
  }, [page]);

  return (
    <div className="animate-fade-in">
      <div className="page-header"><h1 className="page-title">Audit Logs</h1><p className="page-subtitle">Complete system activity trail</p></div>
      {loading ? <div className="loading-container"><div className="spinner"></div></div> : (
        <>
          <div className="table-container">
            <table className="table">
              <thead><tr><th>Time</th><th>User</th><th>Action</th><th>Entity</th><th>IP</th><th>Details</th></tr></thead>
              <tbody>
                {logs.map(l => (
                  <tr key={l.id}>
                    <td style={{ whiteSpace: 'nowrap', fontSize: '0.8125rem' }}>{new Date(l.createdAt).toLocaleString()}</td>
                    <td>{l.user?.fullName || '—'}</td>
                    <td><span className="badge badge-info">{l.action}</span></td>
                    <td>{l.entityType} {l.entityId ? `#${l.entityId.slice(0,8)}` : ''}</td>
                    <td style={{ fontSize: '0.8125rem' }}>{l.ipAddress || '—'}</td>
                    <td style={{ fontSize: '0.8125rem', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>{l.details ? JSON.stringify(l.details) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="toolbar" style={{ marginTop: '1rem', justifyContent: 'center' }}>
            <button className="btn btn-sm btn-outline" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Previous</button>
            <span style={{ fontSize: '0.875rem', color: 'var(--color-gray-500)' }}>Page {page} of {totalPages}</span>
            <button className="btn btn-sm btn-outline" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>Next</button>
          </div>
        </>
      )}
    </div>
  );
}
