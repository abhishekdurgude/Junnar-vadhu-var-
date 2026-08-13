import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { session, isAdmin, signIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (session) return <Navigate to={isAdmin ? '/admin' : '/profiles'} replace />;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const { error } = await signIn(email, password);
    setSubmitting(false);
    if (error) {
      setError(error);
      return;
    }
    navigate('/profiles');
  }

  return (
    <div className="auth-page">
      <div className="auth-decor auth-decor-1" aria-hidden="true" />
      <div className="auth-decor auth-decor-2" aria-hidden="true" />

      <form className="auth-card" onSubmit={handleSubmit} noValidate>
        <img src="/favicon.svg" alt="" aria-hidden="true" className="auth-emblem" />
        <h1 className="auth-title">जुन्नर वधू-वर सूचक मंडळ</h1>
        <p className="auth-subtitle-mr">जुन्नर परिसरातील विश्वासार्ह विवाह मंच</p>
        <p className="auth-login-heading">लॉगिन करा</p>
        <p className="auth-subtitle">तुमच्या खात्यात प्रवेश करण्यासाठी लॉगिन करा</p>

        <label className="field">
          <span className="field-label">Email</span>
          <span className="field-control">
            <svg className="field-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h13A2.5 2.5 0 0 1 21 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5v-11Z" stroke="currentColor" strokeWidth="1.6"/>
              <path d="m4 6.5 8 6 8-6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </span>
        </label>

        <label className="field">
          <span className="field-label">Password</span>
          <span className="field-control">
            <svg className="field-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="5" y="10.5" width="14" height="9" rx="2" stroke="currentColor" strokeWidth="1.6"/>
              <path d="M8 10.5V8a4 4 0 1 1 8 0v2.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
            </svg>
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              className="field-toggle"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
            >
              {showPassword ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M3 3l18 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
                  <path d="M10.6 5.2A10.6 10.6 0 0 1 12 5c5.5 0 9.5 4.5 10.5 7-0.4 1-1.3 2.5-2.7 3.9M6.8 6.8C4.7 8.2 3.1 10.2 2.5 12c1 3 5 7 9.5 7 1.4 0 2.7-0.3 3.9-0.9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
                  <path d="M9.9 10a3 3 0 0 0 4.1 4.1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M2.5 12S6.5 5 12 5s9.5 7 9.5 7-4 7-9.5 7-9.5-7-9.5-7Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/>
                  <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.6"/>
                </svg>
              )}
            </button>
          </span>
        </label>

        {error && <p className="form-error" role="alert">{error}</p>}

        <button type="submit" className="btn-signin" disabled={submitting}>
          {submitting ? 'लॉगिन करत आहोत…' : 'लॉगिन करा'}
        </button>

        <p className="auth-hint">
          खाते व्यवस्थापन टीमकडून तयार केले जाते.<br />प्रवेशासाठी आमच्याशी संपर्क साधा.
        </p>

        <a
          href="https://wa.me/917977208361?text=Hello%2C%20I%20need%20help%20accessing%20my%20account."
          target="_blank"
          rel="noreferrer"
          className="auth-whatsapp-cta"
        >
          💬 WhatsApp वर संपर्क करा
        </a>
      </form>
    </div>
  );
}
