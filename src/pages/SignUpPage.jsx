import React, { useState } from 'react';
import { Eye, EyeOff, MapPin } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { AppLogo } from '../components/Toolbar';
import { useToast } from '../components/ToastContext';
import { api } from '../services/api';

export default function SignUpPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const next = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email.trim())) {
      next.email = 'Invalid email address';
    }
    if (!password.trim()) {
      next.password = 'Password cannot be empty';
    }
    if (!fullName.trim()) {
      next.fullName = 'Full name cannot be empty';
    }
    const parsedAge = parseInt(age, 10);
    if (!age.trim() || Number.isNaN(parsedAge) || parsedAge <= 0) {
      next.age = 'Invalid age';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await api.register({
        name: fullName.trim(),
        email: email.trim(),
        password: password.trim(),
        age: parseInt(age.trim(), 10),
        ...(photoUrl.trim() ? { photo: photoUrl.trim() } : {}),
      });
      showToast('Registration Successful', 'success');
      navigate('/login', { replace: true });
    } catch (err) {
      showToast(err.message || 'Registration Failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-page" style={{ background: '#ECEFF4' }}>
      <div className="auth-container">
        <form onSubmit={handleSignUp} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 20 }}>
            <AppLogo size={80} />
            <h1 style={{ fontSize: 24, fontWeight: 700, margin: '16px 0 6px' }}>Local Spike</h1>
            <p style={{ fontSize: 16, color: '#4b5563', margin: 0 }}>Create a new account</p>
          </div>

          <div className="toggle-group" style={{ marginTop: 24 }}>
            <button type="button" className="toggle-group-btn active">
              <MapPin size={16} />
              User
            </button>
          </div>

          <div className="m3-field" style={{ marginTop: 20 }}>
            <label className="m3-field-label">Email</label>
            <input
              type="email"
              className={`m3-input ${errors.email ? 'has-error' : ''}`}
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {errors.email && <span className="m3-error-text">{errors.email}</span>}
          </div>

          <div className="m3-field">
            <label className="m3-field-label">Password</label>
            <div className="m3-input-wrap">
              <input
                type={showPassword ? 'text' : 'password'}
                className={`m3-input ${errors.password ? 'has-error' : ''}`}
                placeholder="Password"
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

          <div className="m3-field">
            <label className="m3-field-label">Full Name</label>
            <input
              type="text"
              className={`m3-input ${errors.fullName ? 'has-error' : ''}`}
              placeholder="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            {errors.fullName && <span className="m3-error-text">{errors.fullName}</span>}
          </div>

          <div className="m3-field">
            <label className="m3-field-label">Age</label>
            <input
              type="number"
              className={`m3-input ${errors.age ? 'has-error' : ''}`}
              placeholder="Age"
              value={age}
              onChange={(e) => setAge(e.target.value)}
            />
            {errors.age && <span className="m3-error-text">{errors.age}</span>}
          </div>

          <div className="m3-field">
            <label className="m3-field-label">Photo URL (optional)</label>
            <input
              type="url"
              className="m3-input"
              placeholder="https://..."
              value={photoUrl}
              onChange={(e) => setPhotoUrl(e.target.value)}
            />
          </div>

          <div style={{ marginTop: 'auto', paddingTop: 28, textAlign: 'center' }}>
            <button type="submit" className="btn btn-black btn-full" disabled={loading}>
              {loading ? 'Creating Account...' : 'Sign Up'}
            </button>
            <div style={{ marginTop: 16, fontSize: 14, color: '#374151' }}>
              <Link to="/login" style={{ color: '#111827', fontWeight: 500 }}>
                Already have an account?{' '}
                <span style={{ color: 'var(--m3-primary)', fontWeight: 700 }}>Sign in</span>
              </Link>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
