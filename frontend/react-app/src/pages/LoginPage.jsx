import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Shield,
  Stethoscope,
  User
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { getDashboardPathForRole } from '../context/AuthContext';
import FloatingOrbs from '../components/common/FloatingOrbs';

const ROLES = [
  { value: 'patient', label: 'Patient', icon: User },
  { value: 'doctor', label: 'Doctor', icon: Stethoscope },
  { value: 'admin', label: 'Admin', icon: Shield }
];

export default function LoginPage() {
  const [role, setRole] = useState('patient');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [searchParams] = useSearchParams();
  const isRegistered = searchParams.get('registered') === 'true';

  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim() || !password) {
      setErrorMsg('Please fill in all required fields.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await login(email.trim(), password, role);
      const loggedUser = res.user;
      showToast(`Welcome, ${loggedUser.name}!`, 'success');

      const fromPath = location.state?.from?.pathname;
      const targetPath = fromPath || getDashboardPathForRole(loggedUser.role);
      navigate(targetPath, { replace: true });
    } catch (err) {
      setErrorMsg(err.message || 'Login failed. Invalid credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page auth-backdrop fade-in">
      <FloatingOrbs variant="subtle" />
      <div className="card auth-card">
        <div className="auth-header">
          <div className="auth-icon-badge">
            <Lock size={22} />
          </div>
          <h1>Clinic Login Portal</h1>
          <p>Sign in to access your appointment dashboard</p>
        </div>

        {isRegistered && (
          <div className="alert-banner alert-success">
            <CheckCircle2 size={17} />
            <span>Account registered successfully! Please enter your credentials to log in.</span>
          </div>
        )}

        {errorMsg && (
          <div className="alert-banner alert-error" role="alert">
            <AlertCircle size={17} />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="form-group">
            <label className="form-label">Login As</label>
            <div className="role-selector-grid">
              {ROLES.map((item) => {
                const Icon = item.icon;
                const active = role === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    className={`role-option-btn ${active ? 'active' : ''}`}
                    onClick={() => setRole(item.value)}
                  >
                    <Icon size={16} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="login-email" className="form-label">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              className="form-control"
              placeholder="e.g. sneha@example.com or ananya@clinic.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <div className="form-label-row">
              <label htmlFor="login-password" className="form-label" style={{ marginBottom: 0 }}>
                Password
              </label>
              <Link to="/forgot-password" className="small-link">
                Forgot Password?
              </Link>
            </div>
            <div className="password-field-wrap">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                className="form-control"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className={`btn btn-primary btn-block btn-lg ${submitting ? 'btn-loading' : ''}`}
            disabled={submitting}
          >
            {submitting && <Loader2 size={17} className="btn-spinner" />}
            {submitting ? 'Signing In...' : 'Login'}
          </button>
        </form>

        <div className="demo-creds-box">
          <div className="demo-creds-title">
            <KeyRound size={14} /> Predefined Clinic Demo Credentials:
          </div>
          <div className="demo-cred-row">
            <span>
              <strong>Patient:</strong> sneha@example.com
            </span>
            <code>123456</code>
          </div>
          <div className="demo-cred-row">
            <span>
              <strong>Doctor 1 (Cardiology):</strong> ananya@clinic.com
            </span>
            <code>doctor123</code>
          </div>
          <div className="demo-cred-row">
            <span>
              <strong>Doctor 2 (Dermatology):</strong> rahul@clinic.com
            </span>
            <code>doctor123</code>
          </div>
          <div className="demo-cred-row">
            <span>
              <strong>Admin:</strong> admin@clinic.com
            </span>
            <code>admin123</code>
          </div>
        </div>

        <p className="auth-footer">
          Don&apos;t have a patient account?{' '}
          <Link to="/signup" style={{ fontWeight: 700 }}>
            Sign Up As Patient
          </Link>
        </p>
      </div>
    </div>
  );
}
