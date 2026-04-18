import { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';

export default function SignUpModal({ onClose, onSwitchToLogin }) {
  const [form, setForm] = useState({ fullName: '', email: '', enrollmentNumber: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (form.password !== form.confirmPassword) { setError('Passwords do not match'); return; }
    setLoading(true);
    try {
      await signup(form);
      setSuccess('Account created! Please login. Admin will assign your role.');
    } catch (err) {
      setError(err.response?.data?.message || 'Sign up failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Create Account</h2>
          <button className="modal-close" onClick={onClose} id="signup-close-btn">✕</button>
        </div>
        <div className="modal-body">
          {error && <div className="alert alert-error">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}
          {!success && (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="signup-name">Full Name</label>
                <input id="signup-name" name="fullName" className="form-input" placeholder="John Doe" value={form.fullName} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="signup-email">Email Address</label>
                <input id="signup-email" name="email" type="email" className="form-input" placeholder="you@university.edu" value={form.email} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="signup-enrollment">Enrollment / Employee Number</label>
                <input id="signup-enrollment" name="enrollmentNumber" className="form-input" placeholder="STU001" value={form.enrollmentNumber} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="signup-password">Password</label>
                <input id="signup-password" name="password" type="password" className="form-input" placeholder="Min 8 characters" value={form.password} onChange={handleChange} required minLength={8} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="signup-confirm">Confirm Password</label>
                <input id="signup-confirm" name="confirmPassword" type="password" className="form-input" placeholder="Re-enter password" value={form.confirmPassword} onChange={handleChange} required />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading} id="signup-submit-btn">
                {loading ? 'Creating...' : 'Create Account'}
              </button>
            </form>
          )}
          <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: 'var(--color-gray-500)' }}>
            Already have an account?{' '}
            <button onClick={onSwitchToLogin} style={{ background: 'none', color: 'var(--color-accent)', fontWeight: 600, fontSize: '0.875rem', textDecoration: 'underline' }} id="signup-switch-login">Login</button>
          </p>
        </div>
      </div>
    </div>
  );
}
