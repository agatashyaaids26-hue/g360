import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  HeartHandshake,
  LifeBuoy,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import { useGrowth360 } from '@/context/Growth360Context';
import { accessControl } from '@/services/accessControl';

type StaffDashTab = 'directory' | 'clarifications' | 'tickets';

export const StaffDashboardPage: React.FC = () => {
  const { session, store } = useGrowth360();
  const [activeTab, setActiveTab] = useState<StaffDashTab>('directory');
  const [query, setQuery] = useState('');
  const [cohortFilter, setCohortFilter] = useState<'all' | '10-A' | '10-B'>('all');

  const assignedStudents = useMemo(
    () => accessControl.filterAssignedStudents(session, store.students),
    [session, store.students],
  );

  const filteredStudents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return assignedStudents.filter((s) => {
      if (cohortFilter !== 'all' && s.gradeSection !== cohortFilter) return false;
      if (!q) return true;
      const myInts = store.interests
        .filter((i) => i.studentId === s.id)
        .map((i) => i.title.toLowerCase())
        .join(' ');
      return (
        s.fullName.toLowerCase().includes(q) ||
        s.rollNumber.toLowerCase().includes(q) ||
        s.studentUid.toLowerCase().includes(q) ||
        myInts.includes(q)
      );
    });
  }, [assignedStudents, cohortFilter, query, store.interests]);

  const helpRequests = store.learningResponses.filter((r) => r.assistanceRequested);
  const openTickets = store.tickets.filter(
    (t) => t.status !== 'CLOSED' && t.status !== 'RESOLVED' && accessControl.canViewTicket(session, t),
  );
  const pendingSessions = store.mentoringSessions.filter((m) => m.status === 'requested' || m.status === 'confirmed');
  const careAlertsCount = session?.confidentialClearance
    ? store.supportRequests.filter((r) => r.status !== 'RESOLVED').length
    : 0;

  const tabs: Array<{ id: StaffDashTab; label: string; icon: React.ComponentType<{ className?: string }>; count: number }> = [
    { id: 'directory', label: 'Student Directory', icon: Users, count: assignedStudents.length },
    { id: 'clarifications', label: 'Clarifications & Mentoring', icon: BookOpen, count: helpRequests.length + pendingSessions.length },
    { id: 'tickets', label: 'Tickets & Alerts', icon: LifeBuoy, count: openTickets.length + careAlertsCount },
  ];

  return (
    <div className="space-y-7">
      <section className="bg-white rounded-2xl p-6 border border-stone-200/90 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-mono uppercase tracking-wider text-purple-700 font-semibold">
            {session?.role.toUpperCase()} WORKSPACE · Horizon Grade 10 Cohorts
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
            Welcome, {session?.fullName}
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Switch between your assigned 70-student directory, clarification & mentoring queues, and open tickets.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 shrink-0 text-xs">
          <div className="border-l-2 border-slate-300 pl-3">
            <div className="text-slate-500">Students</div>
            <div className="text-xl font-extrabold text-slate-950">{assignedStudents.length}</div>
          </div>
          <div className="border-l-2 border-blue-500 pl-3">
            <div className="text-blue-700">Help Flags</div>
            <div className="text-xl font-extrabold text-slate-950">{helpRequests.length}</div>
          </div>
          <div className="border-l-2 border-purple-500 pl-3">
            <div className="text-purple-700">Mentoring</div>
            <div className="text-xl font-extrabold text-slate-950">{pendingSessions.length}</div>
          </div>
          <div className="border-l-2 border-emerald-500 pl-3">
            <div className="text-emerald-700">{session?.confidentialClearance ? 'CARE Alerts' : 'Tickets'}</div>
            <div className="text-xl font-extrabold text-slate-950">
              {session?.confidentialClearance ? careAlertsCount : openTickets.length}
            </div>
          </div>
        </div>
      </section>

      {/* Organised Staff Tab Bar */}
      <div className="border-b border-stone-200 flex items-center gap-1 overflow-x-auto">
        {tabs.map((t) => {
          const Icon = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 whitespace-nowrap transition ${
                isActive
                  ? 'border-slate-900 text-slate-950'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${
                  isActive ? 'bg-slate-900 text-white' : 'bg-stone-200/80 text-slate-700'
                }`}
              >
                {t.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: STUDENT DIRECTORY */}
      {activeTab === 'directory' && (
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-950">Student Directory ({filteredStudents.length})</h2>
              <p className="text-xs text-slate-500">
                Search by name, roll number, ID, or personal interest. Click any student for their Unified Profile.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search 70 students..."
                  className="rounded-xl bg-white border border-slate-200 pl-9 pr-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 w-56"
                />
              </div>
              <select
                value={cohortFilter}
                onChange={(e) => setCohortFilter(e.target.value as 'all' | '10-A' | '10-B')}
                className="rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs text-slate-700 font-medium"
              >
                <option value="all">All Sections (70)</option>
                <option value="10-A">Section 10-A (35)</option>
                <option value="10-B">Section 10-B (35)</option>
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredStudents.map((s) => {
              const sResps = store.learningResponses.filter((r) => r.studentId === s.id);
              const clearTopics = sResps.filter((r) => r.clarity === 'clear').length;
              const needsSupport = sResps.filter((r) => r.clarity === 'difficult' || r.clarity === 'help_requested').length;
              const sInterests = store.interests.filter((i) => i.studentId === s.id).slice(0, 2);
              const latestHistory = store.progressHistory.find((h) => h.studentId === s.id && !h.isConfidential);

              return (
                <Link
                  key={s.id}
                  to={`/staff/students/${s.id}`}
                  className="group rounded-2xl p-4 bg-white hover:border-blue-500 border border-stone-200/90 transition flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-xs font-bold text-white">
                          {s.avatarInitials}
                        </div>
                        <div>
                          <div className="text-sm font-bold text-slate-900 group-hover:text-blue-700 transition">
                            {s.fullName}
                          </div>
                          <div className="text-[11px] font-mono text-slate-500">
                            {s.rollNumber} · {s.studentUid}
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition" />
                    </div>

                    <div className="flex items-center gap-2 text-[11px]">
                      <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-medium">
                        {clearTopics}/{sResps.length} Clear
                      </span>
                      {needsSupport > 0 && (
                        <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 font-medium">
                          {needsSupport} Revision Flag(s)
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {sInterests.map((int) => (
                        <span
                          key={int.id}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-[10px] text-slate-700"
                        >
                          <Sparkles className="w-2.5 h-2.5 text-purple-600" />
                          {int.title}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 truncate">
                    {latestHistory ? latestHistory.eventTitle : 'Open Unified Profile'}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 2: CLARIFICATIONS & MENTORING */}
      {activeTab === 'clarifications' && (
        <section className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-stone-200/90 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-600" />
                Topic Clarification Requests ({helpRequests.length})
              </h2>
              <Link to="/staff/learn" className="text-xs font-semibold text-blue-600 hover:underline">
                Manage LEARN →
              </Link>
            </div>
            <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
              {helpRequests.slice(0, 10).map((r) => {
                const stu = store.students.find((s) => s.id === r.studentId);
                const top = store.topics.find((t) => t.id === r.topicId);
                return (
                  <Link
                    key={r.id}
                    to={`/staff/students/${r.studentId}`}
                    className="block rounded-xl p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 transition text-xs"
                  >
                    <div className="flex items-center justify-between font-semibold text-slate-900">
                      <span>{stu?.fullName} ({stu?.rollNumber})</span>
                      <span className="text-blue-700 font-mono text-[10px]">{top?.title}</span>
                    </div>
                    <p className="text-slate-600 mt-1">{r.assistanceQuestion}</p>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-stone-200/90 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-purple-600" />
                Upcoming & Requested Mentoring ({pendingSessions.length})
              </h2>
              <Link to="/staff/connect" className="text-xs font-semibold text-purple-700 hover:underline">
                Manage CONNECT →
              </Link>
            </div>
            <div className="space-y-2.5">
              {pendingSessions.map((ms) => {
                const stu = store.students.find((s) => s.id === ms.studentId);
                return (
                  <div key={ms.id} className="rounded-xl p-3.5 bg-slate-50 border border-slate-200 text-xs space-y-1">
                    <div className="flex items-center justify-between font-mono text-[11px]">
                      <span className="text-purple-700 font-semibold uppercase">{ms.status}</span>
                      <span className="text-slate-500">{new Date(ms.scheduledAt).toLocaleString()}</span>
                    </div>
                    <div className="font-bold text-slate-900">{stu?.fullName} — {ms.title}</div>
                    <p className="text-slate-600">{ms.agenda}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: TICKETS & ALERTS */}
      {activeTab === 'tickets' && (
        <section className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-stone-200/90 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <LifeBuoy className="w-4 h-4 text-amber-600" />
                Open Tickets ({openTickets.length})
              </h2>
              <Link to="/staff/tickets" className="text-xs font-semibold text-amber-700 hover:underline">
                Open Ticket Queue →
              </Link>
            </div>
            <div className="space-y-2.5">
              {openTickets.map((t) => {
                const stu = store.students.find((s) => s.id === t.studentId);
                return (
                  <Link
                    key={t.id}
                    to="/staff/tickets"
                    className="block rounded-xl p-3.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 transition text-xs"
                  >
                    <div className="flex items-center justify-between font-mono text-[11px]">
                      <span className="text-amber-700 font-bold">{t.ticketCode}</span>
                      <span className="text-blue-700 font-semibold">{t.status}</span>
                    </div>
                    <div className="font-bold text-slate-900 mt-1">{t.subject}</div>
                    <div className="text-slate-500 mt-0.5">{stu?.fullName} · {t.category}</div>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-stone-200/90 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <HeartHandshake className="w-4 h-4 text-emerald-600" />
                CARE Support Overview
              </h2>
              <Link to="/staff/care" className="text-xs font-semibold text-emerald-700 hover:underline">
                Open CARE →
              </Link>
            </div>
            {session?.confidentialClearance ? (
              <div className="space-y-2.5">
                {store.supportRequests.map((req) => {
                  const stu = store.students.find((s) => s.id === req.studentId);
                  return (
                    <div key={req.id} className="rounded-xl p-3.5 bg-slate-50 border border-slate-200 text-xs space-y-1">
                      <div className="flex items-center justify-between font-mono text-[11px]">
                        <span className="text-emerald-700 font-bold">{req.workflowState}</span>
                        <span className="text-slate-500">{req.status}</span>
                      </div>
                      <div className="font-bold text-slate-900">{stu?.fullName} — {req.topic}</div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-600">
                Confidential CARE alerts are restricted to cleared Counsellors. Your current role ({session?.role}) has
                academic and mentoring access.
              </p>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
