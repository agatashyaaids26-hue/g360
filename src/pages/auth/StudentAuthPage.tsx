import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  GraduationCap,
  KeyRound,
  Loader2,
  Mail,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { BrandMark } from '@/components/common/BrandMark';
import { useGrowth360 } from '@/context/Growth360Context';
import { authService } from '@/services/authService';

type AuthMode = 'login' | 'register' | 'recovery';

export const StudentAuthPage: React.FC = () => {
  const navigate = useNavigate();
  const { setSession, notify } = useGrowth360();

  const [mode, setMode] = useState<AuthMode>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const backendConnected = authService.isBackendConfigured();

  const validate = (): string | null => {
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return 'Please enter a valid student email address.';
    }
    if (mode !== 'recovery' && password.length < 8) {
      return 'Password must be at least 8 characters long.';
    }
    if (mode === 'register') {
      if (fullName.trim().length < 2) return 'Please enter your full name.';
      if (password !== confirmPassword) return 'Passwords do not match.';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    const err = validate();
    if (err) {
      setError(err);
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await authService.signInWithEmail(email, password, 'student');
        if (!res.ok) {
          setError(res.error ?? 'Sign-in failed.');
          return;
        }
        if (res.session) {
          setSession(res.session);
          notify(`Welcome back, ${res.session.fullName}!`, 'success');
          navigate('/student');
        }
      } else if (mode === 'register') {
        const res = await authService.registerStudent(fullName, email, password);
        if (!res.ok) {
          setError(res.error ?? 'Registration failed.');
          return;
        }
        if (res.requiresEmailVerification) {
          setInfo('Registration submitted! Please check your email inbox to confirm your account.');
          setMode('login');
        } else if (res.session) {
          setSession(res.session);
          notify('Account created! Welcome to GROWTH360.', 'success');
          navigate('/student');
        }
      } else {
        const res = await authService.sendPasswordRecovery(email);
        if (!res.ok) {
          setError(res.error ?? 'Could not send recovery email.');
          return;
        }
        setInfo('Password recovery link dispatched. Please check your email.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOAuth = async (provider: 'google' | 'apple') => {
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      const res = await authService.signInWithProvider(provider, 'student');
      if (!res.ok) {
        setError(res.error ?? `${provider} sign-in failed.`);
      }
    } finally {
      setLoading(false);
    }
  };

  const enterSandbox = () => {
    const demo = authService.enterDemoSandbox('student');
    setSession(demo);
    notify('Entered Fictional Student Demonstration Sandbox (Aarav Sharma).', 'info');
    navigate('/student');
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-slate-900 flex flex-col justify-between p-4 sm:p-8 relative overflow-hidden">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute -top-32 -left-24 w-96 h-96 rounded-full bg-blue-200/40 blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-purple-200/35 blur-[120px]" />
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
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-700">
            <GraduationCap className="w-4 h-4" />
            STUDENT PORTAL AUTHENTICATION
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-950 leading-tight">
            Your space to learn, reflect, and grow safely.
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Sign in with your verified student account to access weekly learning checklists, voluntary well-being
            check-ins, private e-journaling, and direct mentorship.
          </p>

          {!backendConnected && (
            <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-700 uppercase tracking-wider">
                <AlertCircle className="w-4 h-4" />
                Live Auth Configuration State
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                <code className="bg-slate-100 px-1 rounded">VITE_SUPABASE_URL</code> and{' '}
                <code className="bg-slate-100 px-1 rounded">VITE_SUPABASE_ANON_KEY</code> are not configured in{' '}
                <code className="bg-slate-100 px-1 rounded">.env</code>. Live login, registration, and OAuth will not be
                falsely simulated.
              </p>
              <button
                type="button"
                onClick={enterSandbox}
                className="w-full mt-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition shadow-sm"
              >
                <Sparkles className="w-4 h-4" />
                Enter Fictional Student Demo Sandbox (Aarav Sharma)
              </button>
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6"
        >
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100">
            <button
              type="button"
              onClick={() => { setMode('login'); setError(null); setInfo(null); }}
              className={`flex-1 py-2 rounded-lg text-xs sm:text-sm font-semibold transition ${
                mode === 'login' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setMode('register'); setError(null); setInfo(null); }}
              className={`flex-1 py-2 rounded-lg text-xs sm:text-sm font-semibold transition ${
                mode === 'register' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Register
            </button>
            <button
              type="button"
              onClick={() => { setMode('recovery'); setError(null); setInfo(null); }}
              className={`flex-1 py-2 rounded-lg text-xs sm:text-sm font-semibold transition ${
                mode === 'recovery' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Recover
            </button>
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

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Diya Kulkarni"
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Student Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@school.edu"
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>
            </div>

            {mode !== 'recovery' && (
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Password</label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="w-full rounded-xl bg-slate-50 border border-slate-200 pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white"
                  />
                </div>
              </div>
            )}

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Confirm Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold transition"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : mode === 'register' ? <UserPlus className="w-4 h-4" /> : null}
              <span>
                {mode === 'login'
                  ? 'Sign In to Student Portal'
                  : mode === 'register'
                    ? 'Create Student Account'
                    : 'Send Recovery Email'}
              </span>
            </button>
          </form>

          {mode !== 'recovery' && (
            <>
              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-slate-200" />
                <span className="px-3 text-[11px] uppercase tracking-wider text-slate-400">Or continue with OAuth</span>
                <div className="flex-grow border-t border-slate-200" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleOAuth('google')}
                  className="py-2.5 px-4 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs sm:text-sm font-medium text-slate-700 transition flex items-center justify-center gap-2"
                >
                  <span>Google</span>
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleOAuth('apple')}
                  className="py-2.5 px-4 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs sm:text-sm font-medium text-slate-700 transition flex items-center justify-center gap-2"
                >
                  <span>Apple</span>
                </button>
              </div>
            </>
          )}
        </motion.div>
      </div>

      <div className="relative z-10 text-center text-xs text-slate-500">
        Are you an educator, mentor, or counsellor?{' '}
        <Link to="/auth/staff" className="text-purple-700 font-medium hover:underline">
          Switch to Staff Login
        </Link>
      </div>
    </div>
  );
};
