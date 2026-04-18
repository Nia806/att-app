import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import Landing from './pages/Landing.jsx';
import DashboardLayout from './components/layout/DashboardLayout.jsx';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import UserManagement from './pages/admin/UserManagement.jsx';
import AuditLogs from './pages/admin/AuditLogs.jsx';

// Teacher pages
import TeacherDashboard from './pages/teacher/TeacherDashboard.jsx';
import AttendancePage from './pages/teacher/AttendancePage.jsx';
import AssignmentsPage from './pages/teacher/AssignmentsPage.jsx';
import ExamsPage from './pages/teacher/ExamsPage.jsx';

// Student pages
import StudentDashboard from './pages/student/StudentDashboard.jsx';
import MyAttendance from './pages/student/MyAttendance.jsx';
import MyAssignments from './pages/student/MyAssignments.jsx';
import MyExams from './pages/student/MyExams.jsx';

function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-container"><div className="spinner"></div></div>;
  if (!user) return <Navigate to="/" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

function AppRoutes() {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-container"><div className="spinner"></div></div>;

  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to={`/${user.role.toLowerCase()}`} replace /> : <Landing />} />

      {/* Admin */}
      <Route path="/admin" element={<ProtectedRoute allowedRoles={['ADMIN']}><DashboardLayout><AdminDashboard /></DashboardLayout></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['ADMIN']}><DashboardLayout><UserManagement /></DashboardLayout></ProtectedRoute>} />
      <Route path="/admin/audit-logs" element={<ProtectedRoute allowedRoles={['ADMIN']}><DashboardLayout><AuditLogs /></DashboardLayout></ProtectedRoute>} />

      {/* Teacher */}
      <Route path="/teacher" element={<ProtectedRoute allowedRoles={['TEACHER']}><DashboardLayout><TeacherDashboard /></DashboardLayout></ProtectedRoute>} />
      <Route path="/teacher/attendance" element={<ProtectedRoute allowedRoles={['TEACHER']}><DashboardLayout><AttendancePage /></DashboardLayout></ProtectedRoute>} />
      <Route path="/teacher/assignments" element={<ProtectedRoute allowedRoles={['TEACHER']}><DashboardLayout><AssignmentsPage /></DashboardLayout></ProtectedRoute>} />
      <Route path="/teacher/exams" element={<ProtectedRoute allowedRoles={['TEACHER']}><DashboardLayout><ExamsPage /></DashboardLayout></ProtectedRoute>} />

      {/* Student */}
      <Route path="/student" element={<ProtectedRoute allowedRoles={['STUDENT']}><DashboardLayout><StudentDashboard /></DashboardLayout></ProtectedRoute>} />
      <Route path="/student/attendance" element={<ProtectedRoute allowedRoles={['STUDENT']}><DashboardLayout><MyAttendance /></DashboardLayout></ProtectedRoute>} />
      <Route path="/student/assignments" element={<ProtectedRoute allowedRoles={['STUDENT']}><DashboardLayout><MyAssignments /></DashboardLayout></ProtectedRoute>} />
      <Route path="/student/exams" element={<ProtectedRoute allowedRoles={['STUDENT']}><DashboardLayout><MyExams /></DashboardLayout></ProtectedRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
