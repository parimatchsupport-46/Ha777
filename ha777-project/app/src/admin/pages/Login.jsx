import { useState } from 'react';
import logo from '../../assets/logo.png';
import { useAdminAuth, authErrorMessage } from '../context/AdminAuthContext.jsx';
import { isFirebaseConfigured } from '../firebase.js';

const EyeOpen = () => (
  <svg className="eye-open" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.9" />
  </svg>
);

const EyeOff = () => (
  <svg className="eye-off" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M3 3l18 18" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    <path d="M10.6 6.1A9.9 9.9 0 0 1 12 6c6 0 9.5 6 9.5 6a17 17 0 0 1-3.3 3.8M6.4 8.2A16.7 16.7 0 0 0 2.5 12S6 18 12 18c1.5 0 2.8-.3 4-.8" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M9.9 10.1a3 3 0 0 0 4.2 4.2" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
  </svg>
);

export default function Login() {
  const { login } = useAdminAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    setError('');

    if (!email.trim()) return setError('Please enter your email address.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()))
      return setError('Please enter a valid email address.');
    if (!password) return setError('Please enter your password.');

    setLoading(true);

    try {
      await login(email.trim(), password, remember);
      // auth state change → redirect (AdminApp)
    } catch (err) {
      setError(authErrorMessage(err.code || ''));
      setLoading(false);
    }
  };

  return (
    <div className="login-body">
      <div className="login-wrap">
        <div className="login-card">
          <div className="login-brand">
            <img src={logo} alt="HA777" className="brand-logo" />
            <span className="brand-tag">Admin</span>
          </div>

          <h1 className="login-title">Admin Login</h1>
          <p className="login-sub">Sign in to manage support complaints</p>

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            <div className="login-field">
              <label htmlFor="email">Email ID</label>
              <input
                type="email"
                id="email"
                placeholder="admin@ha777.com"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="login-field">
              <label htmlFor="password">Password</label>
              <div className="password-wrap">
                <input
                  type={showPass ? 'text' : 'password'}
                  id="password"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className={'toggle-pass' + (showPass ? ' active' : '')}
                  onClick={() => setShowPass((v) => !v)}
                  aria-label="Show password"
                >
                  <EyeOpen />
                  <EyeOff />
                </button>
              </div>
            </div>

            <label className="remember-row">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              <span>Keep me logged in</span>
            </label>

            {error && <p className="login-error show">{error}</p>}

            <button type="submit" className={'btn-login' + (loading ? ' loading' : '')} disabled={loading}>
              <span className="btn-spinner" />
              <span className="btn-label">{loading ? 'Logging in...' : 'Login'}</span>
            </button>
          </form>

          {!isFirebaseConfigured && (
            <p className="login-note show">
              Firebase not configured — add your details in the .env file.
            </p>
          )}
        </div>

        <p className="login-foot">HA777 Support Portal — Admin Panel</p>
      </div>
    </div>
  );
}
