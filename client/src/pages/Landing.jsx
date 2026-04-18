import { useState } from 'react';
import LoginModal from '../components/modals/LoginModal.jsx';
import SignUpModal from '../components/modals/SignUpModal.jsx';
import './Landing.css';

export default function Landing() {
  const [showLogin, setShowLogin] = useState(false);
  const [showSignUp, setShowSignUp] = useState(false);

  return (
    <div className="landing">
      {/* Navigation */}
      <nav className="landing-nav">
        <div className="landing-nav-inner">
          <div className="landing-logo">
            <span className="landing-logo-icon">🎓</span>
            <span className="landing-logo-text">UAMS</span>
          </div>
          <div className="landing-nav-actions">
            <button className="btn btn-outline btn-sm" onClick={() => setShowLogin(true)} id="nav-login-btn">
              Login
            </button>
            <button className="btn btn-primary btn-sm" onClick={() => setShowSignUp(true)} id="nav-signup-btn">
              Sign Up
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-badge">University Academic Management System</div>
          <h1 className="hero-title">
            Streamline Your
            <span className="hero-accent"> Academic</span>
            <br />Management
          </h1>
          <p className="hero-subtitle">
            A comprehensive, secure portal for attendance tracking, assignment management,
            and examination results — designed for modern universities.
          </p>
          <div className="hero-actions">
            <button className="btn btn-primary btn-lg" onClick={() => setShowLogin(true)} id="hero-login-btn">
              Login to Portal
            </button>
            <button className="btn btn-outline btn-lg" onClick={() => setShowSignUp(true)} id="hero-signup-btn">
              Create Account
            </button>
          </div>
          <div className="hero-stats">
            <div className="hero-stat">
              <span className="hero-stat-value">10K+</span>
              <span className="hero-stat-label">Students</span>
            </div>
            <div className="hero-stat-divider"></div>
            <div className="hero-stat">
              <span className="hero-stat-value">500+</span>
              <span className="hero-stat-label">Faculty</span>
            </div>
            <div className="hero-stat-divider"></div>
            <div className="hero-stat">
              <span className="hero-stat-value">99.9%</span>
              <span className="hero-stat-label">Uptime</span>
            </div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-card hero-card-1">
            <div className="hero-card-icon">📋</div>
            <div className="hero-card-label">Live Attendance</div>
            <div className="hero-card-value">47/52 Present</div>
            <div className="hero-card-bar">
              <div className="hero-card-bar-fill" style={{ width: '90%' }}></div>
            </div>
          </div>
          <div className="hero-card hero-card-2">
            <div className="hero-card-icon">📝</div>
            <div className="hero-card-label">Assignments</div>
            <div className="hero-card-value">3 Pending</div>
          </div>
          <div className="hero-card hero-card-3">
            <div className="hero-card-icon">🏆</div>
            <div className="hero-card-label">Exam Result</div>
            <div className="hero-card-value">Grade: A</div>
            <div className="hero-card-subvalue">92%</div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features" id="features">
        <div className="features-inner">
          <div className="section-header">
            <span className="section-tag">Features</span>
            <h2 className="section-title">Everything You Need in One Portal</h2>
            <p className="section-subtitle">
              Three powerful modules working together to transform how your university manages academics.
            </p>
          </div>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon feature-icon-attendance">📋</div>
              <h3 className="feature-title">Attendance Tracking</h3>
              <p className="feature-desc">
                Real-time session-based attendance with live counters, proxy detection,
                teacher corrections, Excel roster uploads, and CSV exports.
              </p>
              <ul className="feature-list">
                <li>✓ Live Socket.IO updates</li>
                <li>✓ Proxy flagging</li>
                <li>✓ Batch roster upload</li>
                <li>✓ CSV export</li>
              </ul>
            </div>
            <div className="feature-card feature-card-accent">
              <div className="feature-icon feature-icon-assignments">📝</div>
              <h3 className="feature-title">Assignment Management</h3>
              <p className="feature-desc">
                Create assignments with due dates, accept text or file submissions,
                grade with remarks, and publish results securely.
              </p>
              <ul className="feature-list">
                <li>✓ File & text submissions</li>
                <li>✓ Due date enforcement</li>
                <li>✓ Grading with remarks</li>
                <li>✓ IDOR-protected results</li>
              </ul>
            </div>
            <div className="feature-card">
              <div className="feature-icon feature-icon-exams">🏆</div>
              <h3 className="feature-title">Examination Marks</h3>
              <p className="feature-desc">
                Bulk marks entry, automatic grade calculation (A–F),
                publish/reopen with full audit trail, and student-specific views.
              </p>
              <ul className="feature-list">
                <li>✓ Bulk marks grid</li>
                <li>✓ Auto grade letters</li>
                <li>✓ Publish/reopen controls</li>
                <li>✓ Immutable audit trail</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="how-it-works">
        <div className="how-inner">
          <div className="section-header">
            <span className="section-tag">Process</span>
            <h2 className="section-title">How It Works</h2>
            <p className="section-subtitle">Get started in three simple steps</p>
          </div>
          <div className="steps">
            <div className="step">
              <div className="step-number">1</div>
              <h3 className="step-title">Sign Up & Get Verified</h3>
              <p className="step-desc">
                Create your account and get your role assigned by the admin.
                Students, teachers, and admins each see their own tailored dashboard.
              </p>
            </div>
            <div className="step-connector"></div>
            <div className="step">
              <div className="step-number">2</div>
              <h3 className="step-title">Join Your Batch</h3>
              <p className="step-desc">
                Teachers create batches and upload rosters. Students are enrolled
                and can immediately start tracking attendance and submitting work.
              </p>
            </div>
            <div className="step-connector"></div>
            <div className="step">
              <div className="step-number">3</div>
              <h3 className="step-title">Track & Achieve</h3>
              <p className="step-desc">
                Mark attendance in real-time, submit assignments before deadlines,
                and view exam marks — all in one secure, role-based portal.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section className="security">
        <div className="security-inner">
          <div className="section-header">
            <span className="section-tag">Security</span>
            <h2 className="section-title">Enterprise-Grade Security</h2>
          </div>
          <div className="security-grid">
            <div className="security-item">
              <span className="security-icon">🔐</span>
              <span>JWT + Refresh Token Rotation</span>
            </div>
            <div className="security-item">
              <span className="security-icon">🛡️</span>
              <span>Role-Based Access Control</span>
            </div>
            <div className="security-item">
              <span className="security-icon">🔒</span>
              <span>Argon2id Password Hashing</span>
            </div>
            <div className="security-item">
              <span className="security-icon">📊</span>
              <span>Complete Audit Trail</span>
            </div>
            <div className="security-item">
              <span className="security-icon">⚡</span>
              <span>Rate Limiting & Brute-Force Protection</span>
            </div>
            <div className="security-item">
              <span className="security-icon">✅</span>
              <span>Input Validation (Zod)</span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <span className="landing-logo-icon">🎓</span>
            <span className="landing-logo-text">UAMS</span>
            <p className="footer-tagline">University Academic Management System</p>
          </div>
          <div className="footer-links">
            <a href="#features">Features</a>
            <a href="#" onClick={(e) => { e.preventDefault(); setShowLogin(true); }}>Login</a>
            <a href="#" onClick={(e) => { e.preventDefault(); setShowSignUp(true); }}>Sign Up</a>
          </div>
          <div className="footer-bottom">
            <p>© {new Date().getFullYear()} UAMS. Built with security and performance in mind.</p>
          </div>
        </div>
      </footer>

      {/* Modals */}
      {showLogin && (
        <LoginModal
          onClose={() => setShowLogin(false)}
          onSwitchToSignUp={() => { setShowLogin(false); setShowSignUp(true); }}
        />
      )}
      {showSignUp && (
        <SignUpModal
          onClose={() => setShowSignUp(false)}
          onSwitchToLogin={() => { setShowSignUp(false); setShowLogin(true); }}
        />
      )}
    </div>
  );
}
