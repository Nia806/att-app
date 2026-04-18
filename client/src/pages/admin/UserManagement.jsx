import { useState, useEffect } from 'react';
import api from '../../api/axios.js';

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users', { params: { search, limit: 100 } });
      setUsers(res.data.users);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { loadUsers(); }, []);

  const updateRole = async (id, role) => {
    try {
      await api.patch(`/users/${id}/role`, { role });
      setMsg('Role updated');
      loadUsers();
      setTimeout(() => setMsg(''), 3000);
    } catch (err) { setMsg(err.response?.data?.message || 'Failed'); }
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header"><h1 className="page-title">User Management</h1><p className="page-subtitle">Manage user roles and access</p></div>
      {msg && <div className="alert alert-success">{msg}</div>}
      <div className="toolbar">
        <input className="form-input" style={{ maxWidth: 300 }} placeholder="Search users..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && loadUsers()} />
        <button className="btn btn-primary btn-sm" onClick={loadUsers}>Search</button>
      </div>
      {loading ? <div className="loading-container"><div className="spinner"></div></div> : (
        <div className="table-container">
          <table className="table">
            <thead><tr><th>Name</th><th>Email</th><th>Enrollment #</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td style={{ fontWeight: 600 }}>{u.fullName}</td>
                  <td>{u.email}</td>
                  <td>{u.enrollmentNumber}</td>
                  <td><span className={`badge badge-${u.role === 'ADMIN' ? 'danger' : u.role === 'TEACHER' ? 'info' : 'accent'}`}>{u.role}</span></td>
                  <td><span className={`badge badge-${u.isLocked ? 'danger' : 'success'}`}>{u.isLocked ? 'Locked' : 'Active'}</span></td>
                  <td>
                    <select className="form-select" value={u.role} onChange={(e) => updateRole(u.id, e.target.value)}>
                      <option value="STUDENT">Student</option><option value="TEACHER">Teacher</option><option value="ADMIN">Admin</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
