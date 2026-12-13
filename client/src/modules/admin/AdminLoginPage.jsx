import { ArrowLeft, Lock } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../shared/AuthContext.jsx';
import { SEOHead } from '../../shared/SEOHead.jsx';

export function AdminLoginPage() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Sign in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <SEOHead title="Admin Sign In" description="Sign in to the JDWA permission-based content and association admin portal." />
      <div className="jdwa-surface rounded-2xl p-8 w-full max-w-md flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline">
            <ArrowLeft className="w-4 h-4" /> Back to public site
          </Link>
          <img src="/images/logo-jdwa.svg" alt="JDWA Logo" className="w-9 h-9 rounded-lg" />
        </div>

        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">ASSOCIATION &amp; PLATFORM ADMIN</span>
          <h1 className="font-display text-3xl text-[var(--text-primary)] mt-1">Sign in</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Named account authentication. Access is enforced on the server by permission.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-sm font-semibold text-[var(--text-primary)]">Email address</span>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@jharsugudawushu.org"
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-sm font-semibold text-[var(--text-primary)]">Password</span>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
            />
          </label>

          {error && (
            <p role="alert" className="text-sm font-semibold text-rose-500">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="jdwa-btn-primary inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm disabled:opacity-50"
          >
            <Lock className="w-4 h-4" />
            <span>{submitting ? 'Signing in…' : 'Sign in to Admin Panel'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
