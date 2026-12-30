import React, { useState } from 'react';
import { Eye, EyeOff, Lock, MapPin } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { AppLogo } from '../components/Toolbar';
import { useToast } from '../components/ToastContext';
import { api } from '../services/api';
import { sessionManager } from '../services/session';

export default function LoginPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [role, setRole] = useState('user');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  // Forgot Password modal state
  const [forgotOpen, setForgotOpen] = useState(false);
  const [fpEmail, setFpEmail] = useState('');
  const [fpNewPass, setFpNewPass] = useState('');
  const [fpConfirmPass, setFpConfirmPass] = useState('');
  const [fpErrors, setFpErrors] = useState({});
  const [fpLoading, setFpLoading] = useState(false);

  const validate = () => {
    const nextErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email.trim())) {
      nextErrors.email = 'Invalid email address';
    }
    if (!password.trim()) {
      nextErrors.password = 'Password cannot be empty';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!validate()) return;
    setLoading(true);
    try {
      if (role === 'admin') {
        const res = await api.adminLogin({
          email: email.trim(),
          password: password.trim(),
        });
        if (!res?.admin) {
          const msg = 'Admin data not found';
          setFormError(msg);
          showToast(msg, 'error');
          return;
        }
        if (password.trim() !== res.admin.password) {
          const msg = 'Invalid Admin Password';
          setFormError(msg);
          showToast(msg, 'error');
          return;
        }
        if (res.admin.token?.storingToken) {
          sessionManager.saveToken(res.admin.token.storingToken);
        } else {
          sessionManager.saveToken('admin-session');
        }
        sessionManager.saveRole('admin');
        showToast('Admin Login Successful', 'success');
        navigate('/admin', { replace: true });
      } else {
        const res = await api.login({
          email: email.trim(),
          password: password.trim(),
        });
        const token = res?.user?.token?.storingToken;
        if (!token) {
          const msg = 'User Login Failed';
          setFormError(msg);
          showToast(msg, 'error');
          return;
        }
        sessionManager.saveToken(token);
        sessionManager.saveRole('user');
        showToast('User Login Successful', 'success');
        navigate('/home', { replace: true });
      }
    } catch (err) {
      const msg = err.message || 'Login failed';
      setFormError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!fpEmail.trim() || !emailRegex.test(fpEmail.trim())) {
      errs.email = 'Invalid email';
    }
    if (!fpNewPass.trim()) {
      errs.newPassword = 'Enter new password';
    }
    if (fpNewPass !== fpConfirmPass) {
      errs.confirmPassword = 'Passwords do not match';
    }
    setFpErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setFpLoading(true);
    try {
      const res = await api.resetPassword({
        email: fpEmail.trim(),
        newPassword: fpNewPass.trim(),
        confirmPassword: fpConfirmPass.trim(),
      });
      showToast(res?.message || 'Password reset successful', 'success');
      setForgotOpen(false);
      setFpEmail('');
      setFpNewPass('');
      setFpConfirmPass('');
    } catch (err) {
      showToast(err.message || 'Reset failed', 'error');
    } finally {
      setFpLoading(false);
    }
  };

  return (
    <div className="app-page" style={{ background: '#ECEFF4' }}>
      <div className="auth-container">
        <form onSubmit={handleSignIn} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 20 }}>
            <AppLogo size={80} />
            <h1 style={{ fontSize: 24, fontWeight: 700, margin: '16px 0 6px' }}>Local Spike</h1>
            <p style={{ fontSize: 16, color: '#4b5563', margin: 0 }}>Sign in to your account</p>
          </div>

          <div className="toggle-group" style={{ marginTop: 24 }}>
            <button
              type="button"
              className={`toggle-group-btn ${role === 'user' ? 'active' : ''}`}
              onClick={() => {
                setRole('user');
                setFormError('');
              }}
            >
              <MapPin size={16} />
              User
            </button>
            <button
              type="button"
              className={`toggle-group-btn ${role === 'admin' ? 'active' : ''}`}
              onClick={() => {
                setRole('admin');
                setFormError('');
              }}
            >
              <Lock size={16} />
              Admin
            </button>
          </div>

          <div className="m3-field" style={{ marginTop: 24 }}>
            <label className="m3-field-label" htmlFor="login-email">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              className={`m3-input ${errors.email ? 'has-error' : ''}`}
              placeholder="Enter email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {errors.email && <span className="m3-error-text">{errors.email}</span>}
          </div>

          <div className="m3-field">
            <label className="m3-field-label" htmlFor="login-password">
              Password
            </label>
            <div className="m3-input-wrap">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                className={`m3-input ${errors.password ? 'has-error' : ''}`}
                placeholder="Enter password"
                style={{ paddingRight: 42 }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="m3-input-end-btn"
                onClick={() => setShowPassword((s) => !s)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && <span className="m3-error-text">{errors.password}</span>}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
            <button
              type="button"
              className="btn-text"
              style={{ fontSize: 13 }}
              onClick={() => setForgotOpen(true)}
            >
              Forgot Password?
            </button>
          </div>

          {formError && (
            <div
              style={{
                marginTop: 12,
                padding: '10px 14px',
                borderRadius: 10,
                background: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#b91c1c',
                fontSize: 13,
              }}
            >
              {formError}
            </div>
          )}

          <div style={{ marginTop: 'auto', paddingTop: 24, textAlign: 'center' }}>
            <button
              type="submit"
              className="btn btn-black btn-full"
              disabled={loading}
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </button>

            <div style={{ marginTop: 16, fontSize: 14, color: '#374151' }}>
              <Link to="/signup" style={{ color: '#111827', fontWeight: 500 }}>
                Don&apos;t have an account?{' '}
                <span style={{ color: 'var(--m3-primary)', fontWeight: 700 }}>Sign up</span>
              </Link>
            </div>
          </div>
        </form>
      </div>

      {forgotOpen && (
        <div className="modal-backdrop" onClick={() => setForgotOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ margin: '0 0 8px', fontSize: 20, fontWeight: 700 }}>Forgot Password</h2>
            <p style={{ margin: '0 0 12px', fontSize: 13, color: '#6b7280' }}>
              Enter your registered email and new password.
            </p>
            <form onSubmit={handleForgotSubmit}>
              <div className="m3-field">
                <label className="m3-field-label">Email</label>
                <input
                  type="email"
                  className={`m3-input ${fpErrors.email ? 'has-error' : ''}`}
                  value={fpEmail}
                  onChange={(e) => setFpEmail(e.target.value)}
                />
                {fpErrors.email && <span className="m3-error-text">{fpErrors.email}</span>}
              </div>
              <div className="m3-field">
                <label className="m3-field-label">New Password</label>
                <input
                  type="password"
                  className={`m3-input ${fpErrors.newPassword ? 'has-error' : ''}`}
                  value={fpNewPass}
                  onChange={(e) => setFpNewPass(e.target.value)}
                />
                {fpErrors.newPassword && <span className="m3-error-text">{fpErrors.newPassword}</span>}
              </div>
              <div className="m3-field">
                <label className="m3-field-label">Confirm Password</label>
                <input
                  type="password"
                  className={`m3-input ${fpErrors.confirmPassword ? 'has-error' : ''}`}
                  value={fpConfirmPass}
                  onChange={(e) => setFpConfirmPass(e.target.value)}
                />
                {fpErrors.confirmPassword && (
                  <span className="m3-error-text">{fpErrors.confirmPassword}</span>
                )}
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 22 }}>
                <button
                  type="button"
                  className="btn btn-outlined"
                  onClick={() => setForgotOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={fpLoading}>
                  {fpLoading ? 'Submitting...' : 'Submit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
