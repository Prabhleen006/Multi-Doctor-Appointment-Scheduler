import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2, UserPlus } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { validateSignupForm } from '../utils/validators';
import FloatingOrbs from '../components/common/FloatingOrbs';

export default function SignupPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { signup } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const validationError = validateSignupForm(form);
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const res = await signup({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword
      });
      showToast(res.message || 'Account created successfully! Please log in.', 'success');
      navigate('/login?registered=true');
    } catch (err) {
      setErrorMsg(err.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page auth-backdrop fade-in">
      <FloatingOrbs variant="subtle" />
      <div className="card auth-card" style={{ maxWidth: 520 }}>
        <div className="auth-header">
          <div className="auth-icon-badge">
            <UserPlus size={22} />
          </div>
          <h1>Create Patient Account</h1>
          <p>Register to book appointments with clinic doctors</p>
        </div>

        {errorMsg && (
          <div className="alert-banner alert-error" role="alert">
            <AlertCircle size={17} />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="form-group">
            <label className="form-label">Account Type</label>
            <div className="fixed-role-pill">
              <span>
                <CheckCircle2 size={16} /> Patient Account
              </span>
              <small>(Pre-selected)</small>
            </div>
            <p className="field-hint">
              * Doctor accounts are predefined by the clinic administration system.
            </p>
          </div>

          <div className="form-group">
            <label htmlFor="signup-name" className="form-label">
              Full Name *
            </label>
            <input
              id="signup-name"
              type="text"
              className="form-control"
              placeholder="e.g. Sneha Kapadia"
              value={form.name}
              onChange={handleChange('name')}
              required
            />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="signup-email" className="form-label">
                Email Address *
              </label>
              <input
                id="signup-email"
                type="email"
                className="form-control"
                placeholder="sneha@example.com"
                value={form.email}
                onChange={handleChange('email')}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="signup-phone" className="form-label">
                Phone Number *
              </label>
              <input
                id="signup-phone"
                type="tel"
                className="form-control"
                placeholder="9876543210"
                value={form.phone}
                onChange={handleChange('phone')}
                required
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="signup-password" className="form-label">
                Password *
              </label>
              <div className="password-field-wrap">
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-control"
                  placeholder="At least 6 chars"
                  value={form.password}
                  onChange={handleChange('password')}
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

            <div className="form-group">
              <label htmlFor="signup-confirm" className="form-label">
                Confirm Password *
              </label>
              <input
                id="signup-confirm"
                type={showPassword ? 'text' : 'password'}
                className="form-control"
                placeholder="Re-enter password"
                value={form.confirmPassword}
                onChange={handleChange('confirmPassword')}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className={`btn btn-primary btn-block btn-lg ${submitting ? 'btn-loading' : ''}`}
            disabled={submitting}
          >
            {submitting && <Loader2 size={17} className="btn-spinner" />}
            {submitting ? 'Creating Account...' : 'Create Patient Account'}
          </button>
        </form>

        <p className="auth-footer">
          Already registered?{' '}
          <Link to="/login" style={{ fontWeight: 700 }}>
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
}
