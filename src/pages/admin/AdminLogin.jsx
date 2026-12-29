import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Lock, User, ArrowRight, ArrowLeft, ShieldCheck } from 'lucide-react';
import { Logo } from '../../components/Logo';
import { usePlatformAuth } from '../../platform/AuthContext';
import { ErrorBanner, inputClass, labelClass } from '../../platform/PlatformUI';

export default function AdminLogin() {
  const { adminLogin } = usePlatformAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/admin/dashboard';

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await adminLogin(username.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Sign in failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-gujappa-silver lg:grid-cols-12">
      {/* Left Brand Panel */}
      <div className="bg-automotive-grid hidden flex-col justify-between bg-gujappa-navy p-12 text-white lg:col-span-5 lg:flex">
        <Link to="/">
          <Logo variant="dark" />
        </Link>
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-gujappa-orange/40 bg-gujappa-orange/15 px-3.5 py-1 font-heading text-[10px] font-bold uppercase tracking-[0.18em] text-gujappa-orange">
            <ShieldCheck className="h-3.5 w-3.5" />
            Secure Management Portal
          </span>
          <h1 className="mt-5 font-heading text-3xl font-bold leading-tight">
            GUJAPPA Automotive Management Platform
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">
            Unified ERP operations across GUJAPPA Accessories, Motors, Wheel Alignment and Nano Ceramic — powered by PostgreSQL, role-based access control and grounded AI analytics.
          </p>
        </div>
        <div className="border-t border-white/10 pt-5 text-xs text-slate-400">
          Near Ram Theatre Bus Stop · Pudukkottai, Tamil Nadu
        </div>
      </div>

      {/* Right Sign-in Form */}
      <div className="flex flex-col items-center justify-center p-6 sm:p-10 lg:col-span-7">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Link to="/">
              <Logo variant="light" />
            </Link>
          </div>

          <div className="rounded-2xl border border-gujappa-border bg-white p-7 shadow-card sm:p-9">
            <p className="font-heading text-[10.5px] font-bold uppercase tracking-[0.2em] text-gujappa-orange">
              Staff Authentication
            </p>
            <h2 className="mt-1.5 font-heading text-2xl font-bold text-gujappa-navy">
              Admin Sign In
            </h2>
            <p className="mt-1 text-sm text-gujappa-muted">
              Enter your administrator username and password to continue.
            </p>

            <div className="mt-6">
              <ErrorBanner message={error} />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="admin-username" className={labelClass}>Username</label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gujappa-muted" />
                  <input
                    id="admin-username"
                    type="text"
                    required
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter username"
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="admin-password" className={labelClass}>Password</label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gujappa-muted" />
                  <input
                    id="admin-password"
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary mt-2 w-full justify-center disabled:opacity-60"
              >
                <span>{loading ? 'Authenticating…' : 'Sign In to Dashboard'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-6 flex items-center justify-between border-t border-gujappa-border pt-5 text-xs">
              <Link to="/" className="inline-flex items-center gap-1.5 font-medium text-gujappa-muted hover:text-gujappa-navy">
                <ArrowLeft className="h-3.5 w-3.5" />
                Public Website
              </Link>
              <Link to="/login" className="font-semibold text-gujappa-orange hover:underline">
                Customer Portal →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
