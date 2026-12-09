import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Info, KeyRound } from 'lucide-react';
import { isValidEmail } from '../utils/validators';
import FloatingOrbs from '../components/common/FloatingOrbs';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [notice, setNotice] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setNotice('Please enter a valid registered email address.');
      return;
    }
    if (newPassword.length < 6) {
      setNotice('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setNotice('Passwords do not match.');
      return;
    }

    setNotice(
      'Self-service password reset is not yet enabled on the backend API. Please contact the clinic administrator (support@clinic.com) to reset your account password.'
    );
  };

  return (
    <div className="auth-page auth-backdrop fade-in">
      <FloatingOrbs variant="subtle" />
      <div className="card auth-card">
        <div className="auth-header">
          <div className="auth-icon-badge">
            <KeyRound size={22} />
          </div>
          <h1>Reset Password</h1>
          <p>Verify your email and request a password reset</p>
        </div>

        {notice && (
          <div className="alert-banner alert-info" role="status">
            <Info size={17} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{notice}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="form-group">
            <label htmlFor="reset-email" className="form-label">
              Registered Email Address
            </label>
            <input
              id="reset-email"
              type="email"
              className="form-control"
              placeholder="e.g. sneha@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="reset-new-password" className="form-label">
              New Password
            </label>
            <input
              id="reset-new-password"
              type="password"
              className="form-control"
              placeholder="Minimum 6 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="reset-confirm-password" className="form-label">
              Confirm New Password
            </label>
            <input
              id="reset-confirm-password"
              type="password"
              className="form-control"
              placeholder="Re-enter new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block btn-lg">
            Update Password
          </button>
        </form>

        <p className="auth-footer">
          Remembered your password?{' '}
          <Link to="/login" style={{ fontWeight: 700 }}>
            Back to Login
          </Link>
        </p>
      </div>
    </div>
  );
}
