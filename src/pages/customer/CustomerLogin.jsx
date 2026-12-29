import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Phone, KeyRound, User, ArrowRight, ArrowLeft, ShieldCheck } from 'lucide-react';
import { Logo } from '../../components/Logo';
import { usePlatformAuth } from '../../platform/AuthContext';
import { ErrorBanner, inputClass, labelClass } from '../../platform/PlatformUI';

export default function CustomerLogin() {
  const { sendCustomerOtp, verifyCustomerOtp, customerBasicLogin } = usePlatformAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/customer/dashboard';

  const [mode, setMode] = useState('otp'); // 'otp' | 'basic'
  const [step, setStep] = useState('mobile'); // 'mobile' | 'otp'
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [infoMsg, setInfoMsg] = useState('');
  const [devPreview, setDevPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setInfoMsg('');
    setDevPreview('');
    if (nextMode === 'otp') {
      setStep('mobile');
      setOtp('');
    }
  };

  const handleSendOtp = async (e) => {
    e?.preventDefault();
    setError('');
    setInfoMsg('');
    setDevPreview('');
    setLoading(true);
    try {
      const res = await sendCustomerOtp(mobile.trim());
      setInfoMsg(res.message);
      setCooldown(res.resendCooldownSeconds || 60);
      if (res.devMockOtp) setDevPreview(res.devMockOtp);
      setStep('otp');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await verifyCustomerOtp(mobile.trim(), otp.trim());
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleBasicLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await customerBasicLogin(fullName.trim(), mobile.trim());
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gujappa-silver p-5">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <Link to="/">
            <Logo variant="light" />
          </Link>
        </div>

        <div className="rounded-2xl border border-gujappa-border bg-white p-7 shadow-card sm:p-8">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-gujappa-orange-soft px-3 py-1 font-heading text-[10px] font-bold uppercase tracking-[0.14em] text-gujappa-orange">
            <ShieldCheck className="h-3.5 w-3.5" />
            Customer Login
          </div>
          <h1 className="mt-3 font-heading text-2xl font-bold text-gujappa-navy">
            Customer Service Portal
          </h1>
          <p className="mt-1 text-sm text-gujappa-muted">
            Access your registered vehicles, complete service history and downloadable invoices.
          </p>

          {/* Two Sign-In Options Switcher */}
          <div
            role="tablist"
            aria-label="Customer sign-in method"
            className="mt-5 grid grid-cols-2 gap-1 rounded-xl border border-gujappa-border bg-gujappa-silver/70 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'otp'}
              onClick={() => switchMode('otp')}
              className={`rounded-lg px-3 py-2 font-heading text-[11px] font-bold uppercase tracking-[0.06em] transition-all ${
                mode === 'otp'
                  ? 'bg-gujappa-navy text-white shadow-sm'
                  : 'text-gujappa-navy hover:bg-white'
              }`}
            >
              Sign in with OTP
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'basic'}
              onClick={() => switchMode('basic')}
              className={`rounded-lg px-3 py-2 font-heading text-[11px] font-bold uppercase tracking-[0.06em] transition-all ${
                mode === 'basic'
                  ? 'bg-gujappa-navy text-white shadow-sm'
                  : 'text-gujappa-navy hover:bg-white'
              }`}
            >
              Name &amp; Mobile
            </button>
          </div>

          <div className="mt-5">
            <ErrorBanner message={error} />
          </div>

          {mode === 'otp' ? (
            <>
              {infoMsg && (
                <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-700">
                  {infoMsg}
                </div>
              )}

              {devPreview && (
                <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
                  <strong>Development Mock OTP:</strong> <span className="font-mono font-bold">{devPreview}</span>
                  <span className="mt-0.5 block text-[10px]">Shown only when NODE_ENV !== production &amp; SMS_PROVIDER=mock.</span>
                </div>
              )}

              {step === 'mobile' ? (
                <form onSubmit={handleSendOtp} className="space-y-4">
                  <div>
                    <label htmlFor="cust-mobile-otp" className={labelClass}>Registered Mobile Number</label>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gujappa-muted" />
                      <input
                        id="cust-mobile-otp"
                        type="tel"
                        required
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        placeholder="+91 98765 43210"
                        className={`${inputClass} pl-10`}
                      />
                    </div>
                  </div>
                  <button type="submit" disabled={loading} className="btn-primary w-full justify-center disabled:opacity-60">
                    <span>{loading ? 'Sending OTP…' : 'Send One-Time Password'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerify} className="space-y-4">
                  <div>
                    <label htmlFor="cust-otp" className={labelClass}>Enter 6-Digit OTP</label>
                    <div className="relative">
                      <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gujappa-muted" />
                      <input
                        id="cust-otp"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        required
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="••••••"
                        className={`${inputClass} pl-10 font-mono text-base tracking-[0.35em]`}
                      />
                    </div>
                  </div>
                  <button type="submit" disabled={loading || otp.length !== 6} className="btn-primary w-full justify-center disabled:opacity-60">
                    <span>{loading ? 'Verifying…' : 'Verify & Open Portal'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <div className="flex items-center justify-between pt-1 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setStep('mobile');
                        setOtp('');
                        setError('');
                        setInfoMsg('');
                        setDevPreview('');
                      }}
                      className="font-medium text-gujappa-muted hover:text-gujappa-navy"
                    >
                      Change Number
                    </button>
                    <button
                      type="button"
                      disabled={cooldown > 0 || loading}
                      onClick={handleSendOtp}
                      className="font-semibold text-gujappa-orange disabled:text-gujappa-muted"
                    >
                      {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
                    </button>
                  </div>
                </form>
              )}
            </>
          ) : (
            <form onSubmit={handleBasicLogin} className="space-y-4">
              <div>
                <label htmlFor="cust-name" className={labelClass}>Registered Customer Name</label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gujappa-muted" />
                  <input
                    id="cust-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter exact registered name"
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="cust-mobile-basic" className={labelClass}>Registered Mobile Number</label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gujappa-muted" />
                  <input
                    id="cust-mobile-basic"
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="+91 98765 43210"
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full justify-center disabled:opacity-60">
                <span>{loading ? 'Signing in…' : 'Open Customer Portal'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <p className="text-center text-[11px] text-gujappa-muted">
                Enter the exact name and mobile number registered with GUJAPPA.
              </p>
            </form>
          )}

          <div className="mt-6 flex items-center justify-between border-t border-gujappa-border pt-4 text-xs">
            <Link to="/" className="inline-flex items-center gap-1 text-gujappa-muted hover:text-gujappa-navy">
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Website
            </Link>
            <Link to="/admin/login" className="font-semibold text-gujappa-navy hover:text-gujappa-orange">
              Staff Admin →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
