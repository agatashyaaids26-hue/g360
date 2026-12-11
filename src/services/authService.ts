import { getSupabaseClient, isSupabaseConfigured } from './supabaseClient';
import type { AuthSession, UserRole } from '@/types/growth360';

const SESSION_STORAGE_KEY = 'growth360_active_session';

export interface AuthResult {
  ok: boolean;
  session?: AuthSession;
  error?: string;
  notConfigured?: boolean;
  requiresEmailVerification?: boolean;
  requiresStaffToken?: boolean;
}

export const authService = {
  isBackendConfigured(): boolean {
    return isSupabaseConfigured();
  },

  getSavedSession(): AuthSession | null {
    try {
      const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as AuthSession;
    } catch {
      return null;
    }
  },

  saveSession(session: AuthSession | null): void {
    if (session) {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } else {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    }
  },

  async restoreSupabaseSession(): Promise<AuthSession | null> {
    const supabase = getSupabaseClient();
    if (!supabase) return this.getSavedSession();

    const { data } = await supabase.auth.getSession();
    const user = data.session?.user;
    if (!user) {
      const saved = this.getSavedSession();
      return saved?.mode === 'demo_sandbox' ? saved : null;
    }

    const { data: profile } = await supabase
      .from('users')
      .select('id, email, full_name, role')
      .eq('id', user.id)
      .maybeSingle();

    const role = (profile?.role as UserRole | undefined) ?? 'student';
    const saved = this.getSavedSession();

    const session: AuthSession = {
      mode: 'supabase',
      userId: user.id,
      email: profile?.email ?? user.email ?? '',
      fullName: profile?.full_name ?? (user.user_metadata?.full_name as string | undefined) ?? 'GROWTH360 User',
      role,
      staffVerified: role === 'student' ? undefined : saved?.userId === user.id ? saved.staffVerified : false,
      confidentialClearance: role === 'counsellor' || role === 'admin',
    };
    this.saveSession(session);
    return session;
  },

  async signInWithEmail(email: string, password: string, portal: 'student' | 'staff'): Promise<AuthResult> {
    if (!isSupabaseConfigured()) {
      return {
        ok: false,
        notConfigured: true,
        error:
          'Supabase Authentication is not configured in this environment (.env missing VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY). Live authentication cannot be simulated.',
      };
    }

    const supabase = getSupabaseClient()!;
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error || !data.user) {
      return { ok: false, error: error?.message ?? 'Unable to sign in.' };
    }

    const { data: profile } = await supabase
      .from('users')
      .select('id, email, full_name, role')
      .eq('id', data.user.id)
      .maybeSingle();

    const role = (profile?.role as UserRole | undefined) ?? (portal === 'student' ? 'student' : 'teacher');
    if (portal === 'student' && role !== 'student') {
      await supabase.auth.signOut();
      return { ok: false, error: 'This account belongs to Staff. Please use the Staff Login portal.' };
    }
    if (portal === 'staff' && role === 'student') {
      await supabase.auth.signOut();
      return { ok: false, error: 'Student accounts cannot access the Staff Portal.' };
    }

    const session: AuthSession = {
      mode: 'supabase',
      userId: data.user.id,
      email: data.user.email ?? email,
      fullName: profile?.full_name ?? (data.user.user_metadata?.full_name as string | undefined) ?? email.split('@')[0],
      role,
      staffVerified: portal === 'student' ? undefined : false,
      confidentialClearance: role === 'counsellor' || role === 'admin',
    };
    this.saveSession(session);

    return {
      ok: true,
      session,
      requiresStaffToken: portal === 'staff',
    };
  },

  async registerStudent(fullName: string, email: string, password: string): Promise<AuthResult> {
    if (!isSupabaseConfigured()) {
      return {
        ok: false,
        notConfigured: true,
        error:
          'Supabase Authentication is not configured in this environment. Account registration requires a connected Supabase backend.',
      };
    }

    const supabase = getSupabaseClient()!;
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { full_name: fullName.trim(), role: 'student' },
      },
    });

    if (error) {
      return { ok: false, error: error.message };
    }
    if (data.user && !data.session) {
      return { ok: true, requiresEmailVerification: true };
    }
    if (data.user && data.session) {
      const session: AuthSession = {
        mode: 'supabase',
        userId: data.user.id,
        email: data.user.email ?? email,
        fullName: fullName.trim(),
        role: 'student',
      };
      this.saveSession(session);
      return { ok: true, session };
    }
    return { ok: false, error: 'Unexpected registration response.' };
  },

  async signInWithProvider(provider: 'google' | 'apple', portal: 'student' | 'staff'): Promise<AuthResult> {
    if (!isSupabaseConfigured()) {
      return {
        ok: false,
        notConfigured: true,
        error: `${provider === 'google' ? 'Google' : 'Apple'} OAuth requires a configured Supabase project with ${provider.toUpperCase()} provider credentials.`,
      };
    }

    const supabase = getSupabaseClient()!;
    const redirectTo = `${window.location.origin}${portal === 'student' ? '/student' : '/auth/staff'}`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo },
    });
    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true };
  },

  async sendPasswordRecovery(email: string): Promise<AuthResult> {
    if (!isSupabaseConfigured()) {
      return {
        ok: false,
        notConfigured: true,
        error: 'Password recovery email dispatch requires a configured Supabase Auth backend.',
      };
    }
    const supabase = getSupabaseClient()!;
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/student`,
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  },

  /**
   * Validates staff access token strictly server-side via Supabase Edge Function `verify-staff-token`.
   * Never validates or stores plaintext staff tokens in frontend JS.
   */
  async verifyStaffAccessToken(accessToken: string): Promise<AuthResult> {
    if (!isSupabaseConfigured()) {
      return {
        ok: false,
        notConfigured: true,
        error:
          'Server-side staff token verification requires Supabase Edge Function `verify-staff-token`. Frontend token checks are intentionally disabled.',
      };
    }
    const supabase = getSupabaseClient()!;
    const { data, error } = await supabase.functions.invoke('verify-staff-token', {
      body: { accessToken },
    });

    if (error || !data?.verified) {
      return {
        ok: false,
        error: data?.error ?? error?.message ?? 'Staff access token verification failed.',
      };
    }

    const current = this.getSavedSession();
    if (!current) {
      return { ok: false, error: 'No active staff login session.' };
    }

    const updated: AuthSession = {
      ...current,
      role: (data.grantedRole as UserRole) ?? current.role,
      staffVerified: true,
      confidentialClearance: data.grantedRole === 'counsellor' || data.grantedRole === 'admin',
    };
    this.saveSession(updated);
    return { ok: true, session: updated };
  },

  /**
   * Explicit Fictional Demonstration Sandbox entry (never masquerades as live authentication).
   */
  enterDemoSandbox(preset: 'student' | 'teacher' | 'mentor' | 'counsellor'): AuthSession {
    const map: Record<typeof preset, AuthSession> = {
      student: {
        mode: 'demo_sandbox',
        userId: 'user-stu-01',
        email: 'aarav.sharma.01@student.growth360.edu',
        fullName: 'Aarav Sharma',
        role: 'student',
        studentId: 'stu-01',
      },
      teacher: {
        mode: 'demo_sandbox',
        userId: 'user-staff-teacher-1',
        email: 'meera.nair@growth360.edu',
        fullName: 'Prof. Meera Nair',
        role: 'teacher',
        staffId: 'staff-teacher-1',
        staffVerified: true,
        confidentialClearance: false,
      },
      mentor: {
        mode: 'demo_sandbox',
        userId: 'user-staff-mentor-1',
        email: 'kabir.verma@growth360.edu',
        fullName: 'Dr. Kabir Verma',
        role: 'mentor',
        staffId: 'staff-mentor-1',
        staffVerified: true,
        confidentialClearance: false,
      },
      counsellor: {
        mode: 'demo_sandbox',
        userId: 'user-staff-counsellor-1',
        email: 'ananya.sen@growth360.edu',
        fullName: 'Ananya Sen',
        role: 'counsellor',
        staffId: 'staff-counsellor-1',
        staffVerified: true,
        confidentialClearance: true,
      },
    };
    const session = map[preset];
    this.saveSession(session);
    return session;
  },

  async signOut(): Promise<void> {
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut().catch(() => undefined);
    }
    this.saveSession(null);
  },
};
