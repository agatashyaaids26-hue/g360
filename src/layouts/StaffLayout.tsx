import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Bot,
  HeartHandshake,
  Info,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  PanelLeft,
  RotateCcw,
  ShieldCheck,
  User,
  Users,
  X,
} from 'lucide-react';
import { BrandMark } from '@/components/common/BrandMark';
import { useGrowth360 } from '@/context/Growth360Context';
import { authService } from '@/services/authService';

const TOP_NAV = [
  { to: '/staff', label: 'OVERVIEW', icon: LayoutDashboard, end: true, accent: 'text-slate-700' },
  { to: '/staff/learn', label: 'LEARN', icon: BookOpen, end: false, accent: 'text-blue-600' },
  { to: '/staff/care', label: 'CARE', icon: HeartHandshake, end: false, accent: 'text-emerald-600' },
  { to: '/staff/connect', label: 'CONNECT', icon: Users, end: false, accent: 'text-purple-600' },
];

const SIDEBAR_NAV = [
  { to: '/staff', label: 'Home', icon: LayoutDashboard, accent: 'text-slate-700', end: true },
  { to: '/staff/profile', label: 'Profile', icon: User, accent: 'text-purple-600', end: false },
  { to: '/staff/ai-agent', label: 'Personal AI Agent', icon: Bot, accent: 'text-indigo-600', end: false },
  { to: '/staff/tickets', label: 'Tickets / Complaints', icon: LifeBuoy, accent: 'text-amber-600', end: false },
  { to: '/staff/about', label: 'About Us', icon: Info, accent: 'text-cyan-600', end: false },
];

export const StaffLayout: React.FC = () => {
  const { session, setSession, logout, resetDemoData, notify } = useGrowth360();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const switchDemoRole = (role: 'teacher' | 'mentor' | 'counsellor') => {
    const next = authService.enterDemoSandbox(role);
    setSession(next);
    notify(`Switched Demo Sandbox staff persona to ${next.fullName} (${role.toUpperCase()}).`, 'info');
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-slate-900 flex flex-col">
      {session?.mode === 'demo_sandbox' && (
        <div className="bg-purple-50 border-b border-purple-200 px-4 py-1.5 text-[11px] sm:text-xs text-purple-950 flex flex-wrap items-center justify-between gap-2">
          <span>
            <strong>Staff Demo Sandbox</strong> · Signed in as <strong>{session.fullName}</strong> (
            <span className="uppercase">{session.role}</span> · Clearance:{' '}
            {session.confidentialClearance ? 'Confidential CARE Cleared' : 'Standard Academic/Mentor'})
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-purple-700 mr-1 font-medium">Test RBAC Persona:</span>
            {(['teacher', 'mentor', 'counsellor'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => switchDemoRole(r)}
                className={`px-2 py-0.5 rounded font-medium capitalize transition ${
                  session.role === r
                    ? 'bg-purple-600 text-white'
                    : 'bg-white border border-purple-200 hover:bg-purple-100 text-purple-800'
                }`}
              >
                {r}
              </button>
            ))}
            <button
              type="button"
              onClick={resetDemoData}
              className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 transition"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>
        </div>
      )}

      {/* Top Navigation Bar: OVERVIEW, LEARN, CARE, CONNECT + Left-Top Sidebar Toggle */}
      <header className="sticky top-0 z-40 border-b border-stone-200 bg-[#FAF9F6]/90 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              className="p-2 rounded-xl bg-white hover:bg-slate-100 border border-stone-200 text-slate-700 transition"
              aria-label="Toggle left sidebar"
              title="Profile, Tickets & About Us"
            >
              {sidebarOpen ? <X className="w-4 h-4" /> : <PanelLeft className="w-4 h-4" />}
            </button>
            <NavLink to="/staff">
              <BrandMark size="sm" />
            </NavLink>
            <span className="hidden xl:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-50 border border-purple-200 text-[11px] font-mono text-purple-700 font-semibold">
              <ShieldCheck className="w-3 h-3" /> STAFF PORTAL
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-1.5">
            {TOP_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
                      isActive
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-950 hover:bg-stone-200/60'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon className={`w-4 h-4 ${isActive ? 'text-white' : item.accent}`} />
                      <span>{item.label}</span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>

          <NavLink
            to="/staff/profile"
            className={({ isActive }) =>
              `inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition ${
                isActive
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : 'bg-white hover:bg-slate-100 border-stone-200 text-slate-700'
              }`
            }
          >
            <User className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{session?.fullName}</span>
          </NavLink>
        </div>
      </header>

      {/* Left-Top Collapsible Sidebar (Profile, Tickets, About Us, Logout) */}
      {sidebarOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-slate-900/20 backdrop-blur-[1px]"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="fixed top-0 left-0 bottom-0 z-50 w-72 bg-white border-r border-stone-200 shadow-xl flex flex-col justify-between p-5">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <BrandMark size="sm" />
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
                  aria-label="Close sidebar"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="md:hidden space-y-1">
                <div className="px-2 pb-1 text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  Core Pillars
                </div>
                {TOP_NAV.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
                          isActive ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'
                        }`
                      }
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>

              <div className="space-y-1">
                <div className="px-2 pb-1 text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  Account & Support
                </div>
                {SIDEBAR_NAV.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
                          isActive ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon className={`w-4 h-4 ${isActive ? 'text-white' : item.accent}`} />
                          <span>{item.label}</span>
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-3">
              <div className="px-2 text-xs">
                <div className="font-semibold text-slate-900 truncate">{session?.fullName}</div>
                <div className="text-[11px] text-slate-500 truncate">{session?.email}</div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-xs font-semibold text-slate-700 transition"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
    </div>
  );
};
