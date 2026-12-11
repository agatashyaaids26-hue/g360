import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Bell,
  BookOpen,
  Bot,
  HeartHandshake,
  Home,
  Info,
  LifeBuoy,
  LogOut,
  PanelLeft,
  RotateCcw,
  User,
  Users,
  X,
} from 'lucide-react';
import { BrandMark } from '@/components/common/BrandMark';
import { useGrowth360 } from '@/context/Growth360Context';
import { dataService } from '@/services/dataService';

const TOP_NAV = [
  { to: '/student', label: 'HOME', icon: Home, end: true, accent: 'text-slate-700' },
  { to: '/student/learn', label: 'LEARN', icon: BookOpen, end: false, accent: 'text-blue-600' },
  { to: '/student/care', label: 'CARE', icon: HeartHandshake, end: false, accent: 'text-emerald-600' },
  { to: '/student/connect', label: 'CONNECT', icon: Users, end: false, accent: 'text-purple-600' },
];

const SIDEBAR_NAV = [
  { to: '/student', label: 'Home', icon: Home, accent: 'text-slate-700', end: true },
  { to: '/student/profile', label: 'Profile', icon: User, accent: 'text-blue-600', end: false },
  { to: '/student/ai-agent', label: 'Personal AI Agent', icon: Bot, accent: 'text-indigo-600', end: false },
  { to: '/student/tickets', label: 'Tickets / Complaints', icon: LifeBuoy, accent: 'text-amber-600', end: false },
  { to: '/student/about', label: 'About Us', icon: Info, accent: 'text-cyan-600', end: false },
];

export const StudentLayout: React.FC = () => {
  const { session, store, setStore, logout, resetDemoData } = useGrowth360();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const myNotifs = store.notifications.filter((n) => n.userId === session?.userId);
  const unreadCount = myNotifs.filter((n) => !n.isRead).length;

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const handleMarkRead = (id: string, linkPath: string) => {
    setStore(dataService.markNotificationRead(id));
    setNotifOpen(false);
    navigate(linkPath);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-slate-900 flex flex-col">
      {session?.mode === 'demo_sandbox' && (
        <div className="bg-blue-50 border-b border-blue-200 px-4 py-1.5 text-[11px] sm:text-xs text-blue-900 flex flex-wrap items-center justify-between gap-2">
          <span>
            <strong>Fictional Demonstration Sandbox</strong> · Viewing student profile for{' '}
            <strong>{session.fullName}</strong> (changes persist locally in browser storage).
          </span>
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-white border border-blue-200 hover:bg-blue-100 text-blue-800 font-medium transition"
          >
            <RotateCcw className="w-3 h-3" /> Reset Demo Data
          </button>
        </div>
      )}

      {/* Top Navigation Bar: HOME, LEARN, CARE, CONNECT + Left-Top Sidebar Toggle */}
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
            <NavLink to="/student">
              <BrandMark size="sm" />
            </NavLink>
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
                    `inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition ${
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

          <div className="flex items-center gap-2.5 relative">
            <button
              type="button"
              onClick={() => setNotifOpen(!notifOpen)}
              className="relative p-2 rounded-xl bg-white hover:bg-slate-100 border border-stone-200 text-slate-700 transition"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-blue-600 text-[10px] font-bold text-white flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-12 w-80 bg-white rounded-2xl p-3 border border-slate-200 shadow-xl z-50 space-y-2">
                <div className="flex items-center justify-between px-1 pb-1.5 border-b border-slate-100">
                  <span className="text-xs font-semibold text-slate-900">Notifications</span>
                  <span className="text-[11px] text-slate-500">{unreadCount} unread</span>
                </div>
                {myNotifs.length === 0 ? (
                  <p className="text-xs text-slate-500 py-3 text-center">No notifications yet.</p>
                ) : (
                  myNotifs.slice(0, 5).map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => handleMarkRead(n.id, n.linkPath)}
                      className={`w-full text-left p-2.5 rounded-xl border transition ${
                        n.isRead
                          ? 'bg-slate-50 border-slate-100 text-slate-500'
                          : 'bg-blue-50/70 border-blue-200 text-slate-900'
                      }`}
                    >
                      <div className="text-xs font-semibold">{n.title}</div>
                      <div className="text-[11px] opacity-80 mt-0.5 line-clamp-2">{n.message}</div>
                    </button>
                  ))
                )}
              </div>
            )}

            <NavLink
              to="/student/profile"
              className={({ isActive }) =>
                `hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition ${
                  isActive
                    ? 'bg-slate-900 border-slate-900 text-white'
                    : 'bg-white hover:bg-slate-100 border-stone-200 text-slate-700'
                }`
              }
            >
              <User className="w-3.5 h-3.5" />
              <span>{session?.fullName.split(' ')[0]}</span>
            </NavLink>
          </div>
        </div>
      </header>

      {/* Left-Top Collapsible Sidebar (Profile, Tickets / Complaints, About Us, Logout) */}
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

              {/* Mobile-visible Core Pillars */}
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

              {/* Secondary Left Sidebar: Profile, Tickets, About Us */}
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
