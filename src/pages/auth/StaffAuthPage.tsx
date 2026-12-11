import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { BrandMark } from '@/components/common/BrandMark';
import { useGrowth360 } from '@/context/Growth360Context';
import { authService } from '@/services/authService';

export const StaffAuthPage: React.FC = () => {
  const navigate = useNavigate();
  const { session, setSession, notify } = useGrowth360();

  const [step, setStep] = useState<'credentials' | 'token' | 'recovery'>(() =>
    session?.mode === 'supabase' && session.role !== 'student' && !session.staffVerified ? 'token' : 'credentials',
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [staffToken, setStaffToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const backendConnected = authService.isBackendConfigured();

  const handleStaffLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    if (!email.trim() || password.length < 8) {
      setError('Enter a valid institutional email and password (8+ characters).');
      return;
    }

    setLoading(true);
    try {
      const res = await authService.signInWithEmail(email, password, 'staff');
      if (!res.ok) {
        setError(res.error ?? 'Staff authentication failed.');
        return;
      }
      if (res.session) {
        setSession(res.session);
        setStep('token');
        setInfo('Primary credentials accepted. Complete server-side staff access token verification.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleTokenVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (staffToken.trim().length < 12) {
      setError('Staff access tokens must be at least 12 characters.');
      return;
    }
    setLoading(true);
    try {
      const res = await authService.verifyStaffAccessToken(staffToken);
      if (!res.ok) {
        setError(res.error ?? 'Server-side token validation failed.');
        return;
      }
      if (res.session) {
        setSession(res.session);
        notify('Staff identity and server-side token verified.', 'success');
        navigate('/staff');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRecovery = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (!email.trim()) {
      setError('Enter your staff email address.');
      return;
    }
    setLoading(true);
    try {
      const res = await authService.sendPasswordRecovery(email);
      if (!res.ok) {
        setError(res.error ?? 'Recovery request failed.');
        return;
      }
      setInfo('Staff password recovery instructions dispatched.');
    } finally {
      setLoading(false);
    }
  };

  const handleOAuth = async (provider: 'google' | 'apple') => {
    setError(null);
    setLoading(true);
    try {
      const res = await authService.signInWithProvider(provider, 'staff');
      if (!res.ok) setError(res.error ?? 'OAuth failed.');
    } finally {
      setLoading(false);
    }
  };

  const enterStaffDemo = (role: 'teacher' | 'mentor' | 'counsellor') => {
    const demo = authService.enterDemoSandbox(role);
    setSession(demo);
    notify(`Entered Fictional Staff Demo Sandbox (${demo.fullName} · ${role.toUpperCase()}).`, 'info');
    navigate('/staff');
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-slate-900 flex flex-col justify-between p-4 sm:p-8 relative overflow-hidden">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute -top-32 right-0 w-96 h-96 rounded-full bg-purple-200/40 blur-[120px]" />
        <div className="absolute bottom-0 left-0 w-96 h-96 rounded-full bg-emerald-200/35 blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-5xl w-full mx-auto flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-950 transition">
          <ArrowLeft className="w-4 h-4" />
          Back to Gateway
        </Link>
        <BrandMark size="sm" />
      </div>

      <div className="relative z-10 max-w-5xl w-full mx-auto my-8 grid lg:grid-cols-12 gap-10 items-start">
        <motion.div
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-5 space-y-5 pt-2"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 border border-purple-200 text-xs font-semibold text-purple-700">
            <ShieldCheck className="w-4 h-4" />
            STAFF & SUPPORT PORTAL
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-950 leading-tight">
            Zero-trust educator & counsellor gateway.
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Staff access requires both authenticated identity and a server-side validated staff access token stored as a
            salted SHA-256 hash in PostgreSQL—supporting instant revocation, expiry, and role-bound confidential
            clearance.
          </p>

          <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-1.5 text-xs text-slate-700">
            <div className="font-semibold text-slate-900 flex items-center gap-2">
              <Lock className="w-4 h-4 text-emerald-600" />
              Token Security Guarantees
            </div>
            <ul className="space-y-1 text-slate-600">
              <li>• Validated server-side via Edge Function <code className="bg-slate-100 px-1 rounded">verify-staff-token</code></li>
              <li>• Never embedded or checked in frontend JavaScript</li>
              <li>• Confidential CARE records remain restricted to cleared counsellors</li>
            </ul>
          </div>

          {!backendConnected && (
            <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-700 uppercase tracking-wider">
                <AlertCircle className="w-4 h-4" />
                Live Backend & Token Service Not Connected
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Live staff auth requires <code className="bg-slate-100 px-1 rounded">.env</code> Supabase credentials.
                Choose a fictional staff role below to evaluate the 70-student classroom & RBAC isolation in Demo Sandbox:
              </p>
              <div className="grid gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => enterStaffDemo('teacher')}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl bg-white hover:bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-800 transition flex items-center justify-between shadow-xs"
                >
                  <span>Teacher Demo: Prof. Meera Nair (LEARN + Directory)</span>
                  <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                </button>
                <button
                  type="button"
                  onClick={() => enterStaffDemo('mentor')}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl bg-white hover:bg-purple-50 border border-purple-200 text-xs font-semibold text-purple-800 transition flex items-center justify-between shadow-xs"
                >
                  <span>Mentor Demo: Dr. Kabir Verma (CONNECT + Shared Journals)</span>
                  <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                </button>
                <button
                  type="button"
                  onClick={() => enterStaffDemo('counsellor')}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl bg-white hover:bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 transition flex items-center justify-between shadow-xs"
                >
                  <span>Counsellor Demo: Ananya Sen (Confidential CARE Clearance)</span>
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                </button>
              </div>
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6"
        >
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {step === 'credentials'
                  ? 'Step 1 · Institutional Sign In'
                  : step === 'token'
                    ? 'Step 2 · Server-Side Access Token'
                    : 'Staff Password Recovery'}
              </h2>
              <p className="text-xs text-slate-500">Separate from student authentication</p>
            </div>
            {step !== 'recovery' && (
              <button
                type="button"
                onClick={() => { setStep('recovery'); setError(null); setInfo(null); }}
                className="text-xs text-purple-700 font-medium hover:underline"
              >
                Forgot password?
              </button>
            )}
          </div>

          {error && (
            <div className="rounded-xl p-3.5 bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {info && (
            <div className="rounded-xl p-3.5 bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
              <span>{info}</span>
            </div>
          )}

          {step === 'credentials' && (
            <form onSubmit={handleStaffLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Staff Institutional Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="educator@growth360.edu"
                    className="w-full rounded-xl bg-slate-50 border border-slate-200 pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-purple-500 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Password</label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="w-full rounded-xl bg-slate-50 border border-slate-200 pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-purple-500 focus:bg-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-60 text-white text-sm font-semibold transition"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Verify Credentials & Continue</span>
              </button>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-slate-200" />
                <span className="px-3 text-[11px] uppercase tracking-wider text-slate-400">Institutional SSO</span>
                <div className="flex-grow border-t border-slate-200" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleOAuth('google')}
                  className="py-2.5 px-4 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs sm:text-sm font-medium text-slate-700 transition"
                >
                  Google Workspace
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleOAuth('apple')}
                  className="py-2.5 px-4 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs sm:text-sm font-medium text-slate-700 transition"
                >
                  Apple School ID
                </button>
              </div>
            </form>
          )}

          {step === 'token' && (
            <form onSubmit={handleTokenVerify} className="space-y-4">
              <p className="text-xs text-slate-600 leading-relaxed">
                Enter your personal Staff Access Token. It is transmitted over HTTPS directly to the{' '}
                <code className="bg-slate-100 px-1 rounded">verify-staff-token</code> Edge Function and checked against
                your salted SHA-256 credential hash.
              </p>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Staff Access Token</label>
                <input
                  type="password"
                  value={staffToken}
                  onChange={(e) => setStaffToken(e.target.value)}
                  placeholder="Enter issued staff access token"
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-purple-500 focus:bg-white"
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep('credentials')}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-medium"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold transition"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Validate Token Server-Side</span>
                </button>
              </div>
            </form>
          )}

          {step === 'recovery' && (
            <form onSubmit={handleRecovery} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Registered Staff Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="educator@growth360.edu"
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep('credentials')}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-medium"
                >
                  Back to Sign In
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold transition"
                >
                  Dispatch Recovery Link
                </button>
              </div>
            </form>
          )}
        </motion.div>
      </div>

      <div className="relative z-10 text-center text-xs text-slate-500">
        Looking for the Student Portal?{' '}
        <Link to="/auth/student" className="text-blue-700 font-medium hover:underline">
          Switch to Student Login
        </Link>
      </div>
    </div>
  );
};
