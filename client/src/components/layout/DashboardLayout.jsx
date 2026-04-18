import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

export default function DashboardLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const role = user?.role?.toLowerCase();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navItems = {
    admin: [
      { to: '/admin', label: '📊 Dashboard', exact: true },
      { to: '/admin/users', label: '👥 User Management' },
      { to: '/admin/audit-logs', label: '📋 Audit Logs' },
    ],
    teacher: [
      { to: '/teacher', label: '📊 Dashboard', exact: true },
      { to: '/teacher/attendance', label: '📋 Attendance' },
      { to: '/teacher/assignments', label: '📝 Assignments' },
      { to: '/teacher/exams', label: '🏆 Exams' },
    ],
    student: [
      { to: '/student', label: '📊 Dashboard', exact: true },
      { to: '/student/attendance', label: '📋 My Attendance' },
      { to: '/student/assignments', label: '📝 My Assignments' },
      { to: '/student/exams', label: '🏆 My Exams' },
    ],
  };

  const items = navItems[role] || [];

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-brand">🎓 <span>UAMS</span></div>
        </div>
        <nav className="sidebar-nav">
          <div className="sidebar-section">Navigation</div>
          {items.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.exact} className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div style={{ fontSize: '0.8125rem', color: 'var(--color-gray-400)', marginBottom: '0.5rem' }}>
            {user?.fullName}
          </div>
          <div style={{ fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '1rem' }}>
            <span className="badge badge-accent">{user?.role}</span>
          </div>
          <button onClick={handleLogout} className="btn btn-outline btn-sm" style={{ width: '100%', color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }} id="sidebar-logout-btn">
            Logout
          </button>
        </div>
      </aside>
      <main className="main-content">
        {children}
      </main>
    </div>
  );
}
