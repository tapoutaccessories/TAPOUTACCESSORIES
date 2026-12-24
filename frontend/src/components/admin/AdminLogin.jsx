import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Loader2, Lock } from 'lucide-react';
import Logo from '../common/Logo';
import Button from '../ui/Button';
import { apiFetch } from '../../utils/api';

export default function AdminLogin({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleaned = username.trim();
    if (!cleaned || cleaned.length < 3) {
      setError('Enter your admin username.');
      return;
    }
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setError('Log in using your admin username, not an email address.');
      return;
    }
    if (!password || password.length < 6) {
      setError('Enter your password.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const data = await apiFetch('/api/admin/auth/login', {
        method: 'POST',
        body: { username: cleaned, password },
      });
      onLoginSuccess(data.admin);
    } catch (err) {
      setError(err.message || 'Login failed. Check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-ink px-4 py-12">
      <div className="w-full max-w-md border border-steel/30 bg-charcoal p-6 sm:p-8 shadow-silver-glow">
        <div className="mb-6 flex flex-col items-center text-center border-b border-steel/20 pb-6">
          <Logo idSuffix="admin-login" size="sm" />
          <div className="mt-4 inline-flex items-center gap-2 border border-steel/30 bg-ink px-3 py-1 text-[10px] uppercase tracking-[0.25em] text-steel">
            <Lock size={12} /> Vault Administration
          </div>
          <h1 className="mt-3 font-heading text-3xl uppercase tracking-wider text-bone">
            Admin Sign In
          </h1>
          <p className="mt-1 text-xs text-steel/80">
            Authorized staff only. Username and password authentication required.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 border border-red-400/50 bg-[#9B0000]/20 p-3 text-xs text-red-200"
            >
              <AlertCircle size={15} className="mt-0.5 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="admin-username"
              className="mb-1.5 block text-xs uppercase tracking-widest text-steel"
            >
              Username
            </label>
            <input
              id="admin-username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (error) setError('');
              }}
              placeholder="Enter admin username"
              className="w-full rounded-none border border-steel/35 bg-ink px-3.5 py-3 text-sm text-bone placeholder:text-steel/40 focus:border-bone focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-xs uppercase tracking-widest text-steel"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError('');
              }}
              placeholder="Enter admin password"
              className="w-full rounded-none border border-steel/35 bg-ink px-3.5 py-3 text-sm text-bone placeholder:text-steel/40 focus:border-bone focus:outline-none"
            />
          </div>

          <Button
            type="submit"
            variant="chrome"
            size="lg"
            disabled={submitting}
            className="w-full mt-2"
          >
            {submitting ? (
              <>
                <Loader2 size={15} className="animate-spin" /> Authenticating...
              </>
            ) : (
              'Sign In to Vault'
            )}
          </Button>
        </form>

        <div className="mt-6 border-t border-steel/15 pt-4 text-center">
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-xs uppercase tracking-widest text-steel hover:text-bone transition-colors"
          >
            <ArrowLeft size={13} /> Return to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
