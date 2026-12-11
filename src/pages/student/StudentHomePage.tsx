import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Compass,
  HeartHandshake,
  LayoutGrid,
  LifeBuoy,
  Lock,
  Mail,
  Target,
  UserCheck,
  Users,
} from 'lucide-react';
import { useGrowth360 } from '@/context/Growth360Context';

const DAILY_QUOTES = [
  'Progress is rarely linear—curiosity and consistency matter more than getting everything right on the first try.',
  'Asking for clarification on a tricky topic is how deep understanding begins.',
  'You are a whole person with strengths, interests, and ambitions—not a single number on a sheet.',
];

type HomeTab = 'overview' | 'goals' | 'mentoring' | 'notifications';

export const StudentHomePage: React.FC = () => {
  const { session, store } = useGrowth360();
  const student =
    store.students.find((s) => s.id === session?.studentId || s.userId === session?.userId) ?? store.students[0];

  const [activeTab, setActiveTab] = useState<HomeTab>('overview');

  const classroom = store.classrooms.find((c) => c.id === student.classroomId);
  const mentor = store.staff.find((m) => m.id === student.assignedMentorId);
  const counsellor = store.staff.find((c) => c.id === student.assignedCounsellorId);

  const myResponses = useMemo(
    () => store.learningResponses.filter((r) => r.studentId === student.id),
    [store.learningResponses, student.id],
  );
  const flaggedTopics = useMemo(() => {
    return myResponses
      .filter((r) => r.clarity !== 'clear')
      .map((r) => ({
        response: r,
        topic: store.topics.find((t) => t.id === r.topicId),
      }))
      .filter((item) => Boolean(item.topic));
  }, [myResponses, store.topics]);

  const subjectSummaries = useMemo(() => {
    return store.subjects.map((sub) => {
      const subTopics = store.topics.filter((t) => t.subjectId === sub.id);
      const clearCount = subTopics.filter(
        (t) => (myResponses.find((r) => r.topicId === t.id)?.clarity ?? 'clear') === 'clear',
      ).length;
      return {
        id: sub.id,
        name: sub.name,
        code: sub.code,
        total: subTopics.length,
        clear: clearCount,
      };
    });
  }, [store.subjects, store.topics, myResponses]);

  const myInterests = store.interests.filter((i) => i.studentId === student.id);
  const myGoals = store.growthGoals.filter((g) => g.studentId === student.id);
  const myAchievements = store.achievements.filter((a) => a.studentId === student.id);
  const mySessions = store.mentoringSessions.filter((m) => m.studentId === student.id && m.status !== 'completed');
  const myMessages = store.messages.filter((m) => m.studentId === student.id);
  const myJournal = store.journalEntries.filter((j) => j.studentId === student.id);
  const myCheckins = store.wellbeingCheckins
    .filter((w) => w.studentId === student.id && !w.skipped)
    .sort((a, b) => b.checkinDate.localeCompare(a.checkinDate));
  const myTickets = store.tickets.filter((t) => t.studentId === student.id);
  const myNotifs = store.notifications.filter((n) => n.userId === student.userId);
  const myHistory = store.progressHistory.filter((h) => h.studentId === student.id && !h.isConfidential).slice(0, 6);

  const latestCheckin = myCheckins[0];
  const latestMessage = myMessages[0];
  const sharedJournalCount = myJournal.filter((j) => j.isSharedWithMentor).length;
  const clearCount = myResponses.filter((r) => r.clarity === 'clear').length;
  const unreadNotifCount = myNotifs.filter((n) => !n.isRead).length;
  const quote = DAILY_QUOTES[new Date().getDate() % DAILY_QUOTES.length];

  const tabs: Array<{ id: HomeTab; label: string; icon: React.ComponentType<{ className?: string }>; count?: number }> = [
    { id: 'overview', label: 'Pillars Overview', icon: LayoutGrid },
    { id: 'goals', label: 'Goals & Achievements', icon: Target, count: myGoals.length + myAchievements.length },
    { id: 'mentoring', label: 'Mentoring & Tickets', icon: CalendarClock, count: mySessions.length + myTickets.length },
    { id: 'notifications', label: 'Notifications', icon: Bell, count: unreadNotifCount },
  ];

  return (
    <div className="space-y-7">
      {/* Compact Student Identity Header */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl p-6 border border-stone-200/90 space-y-5"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-slate-900 flex items-center justify-center text-lg font-bold text-white shrink-0">
              {student.avatarInitials}
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500">
                <span className="px-2 py-0.5 rounded bg-blue-50 border border-blue-200 text-blue-700 font-semibold">
                  {student.studentUid}
                </span>
                <span>{classroom?.name ?? `Section ${student.gradeSection}`}</span>
                <span>· Roll {student.rollNumber}</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
                {student.fullName}
              </h1>
              <p className="text-xs text-slate-500">{student.email}</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 shrink-0">
            <div className="border-l-2 border-slate-300 pl-3 text-xs">
              <div className="text-[10px] font-mono uppercase tracking-wider text-purple-700 font-semibold">
                Assigned Mentor
              </div>
              <div className="font-bold text-slate-900 mt-0.5">{mentor?.fullName ?? 'Dr. Kabir Verma'}</div>
              <div className="text-slate-500">{mentor?.officeHours}</div>
            </div>
            <div className="border-l-2 border-slate-300 pl-3 text-xs">
              <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-700 font-semibold">
                Confidential Support
              </div>
              <div className="font-bold text-slate-900 mt-0.5">{counsellor?.fullName ?? 'Ananya Sen'}</div>
              <div className="text-slate-500">Voluntary & Private</div>
            </div>
          </div>
        </div>

        <p className="text-sm text-slate-600 italic border-t border-slate-100 pt-3">“{quote}”</p>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 mr-1 flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-blue-600" /> Interests:
            </span>
            {myInterests.map((int) => (
              <span
                key={int.id}
                className="px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200 text-xs text-slate-700"
              >
                {int.title}
              </span>
            ))}
          </div>
          <Link to="/student/learn" className="text-xs font-semibold text-blue-600 hover:underline shrink-0">
            Edit interests →
          </Link>
        </div>
      </motion.section>

      {/* Organised Tab Bar */}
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
              {t.count !== undefined && t.count > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${
                    isActive ? 'bg-slate-900 text-white' : 'bg-stone-200/80 text-slate-700'
                  }`}
                >
                  {t.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: PILLARS OVERVIEW */}
      {activeTab === 'overview' && (
        <section className="grid lg:grid-cols-3 gap-6">
          {/* LEARN */}
          <div className="bg-white rounded-2xl p-6 border border-stone-200/90 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-blue-600 font-semibold">Pillar 01</span>
                    <h2 className="text-lg font-bold text-slate-950 leading-none">LEARN</h2>
                  </div>
                </div>
                <span className="text-xs font-mono font-semibold text-blue-700">
                  {clearCount}/{myResponses.length} clear
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {subjectSummaries.map((sub) => (
                  <div key={sub.id} className="flex items-center justify-between text-xs py-2">
                    <span className="text-slate-700 font-medium">{sub.name}</span>
                    <span className="font-mono text-slate-500">
                      {sub.clear}/{sub.total} clear
                    </span>
                  </div>
                ))}
              </div>

              {flaggedTopics.length > 0 && (
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 text-xs">
                  <div className="font-semibold text-slate-900 mb-1 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                    Flagged for revision:
                  </div>
                  <ul className="space-y-0.5 text-slate-600">
                    {flaggedTopics.slice(0, 3).map(({ topic, response }) => (
                      <li key={response.id} className="truncate">
                        • {topic?.title}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <Link
              to="/student/learn"
              className="inline-flex items-center justify-between pt-3 border-t border-slate-100 text-xs font-semibold text-blue-600 hover:text-blue-800 transition"
            >
              <span>Open Weekly Checklists & Interests</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* CARE */}
          <div className="bg-white rounded-2xl p-6 border border-stone-200/90 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <HeartHandshake className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-600 font-semibold">Pillar 02</span>
                    <h2 className="text-lg font-bold text-slate-950 leading-none">CARE</h2>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-700 font-semibold">
                  <Lock className="w-3 h-3" /> Voluntary
                </span>
              </div>

              {latestCheckin ? (
                <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 space-y-1 text-xs">
                  <div className="flex items-center justify-between text-slate-500 font-mono text-[11px]">
                    <span>Last Check-In</span>
                    <span>{latestCheckin.checkinDate}</span>
                  </div>
                  <div className="text-sm font-bold text-slate-900 capitalize">
                    {latestCheckin.moodLabel} · Energy {latestCheckin.energyLevel}/5
                  </div>
                  {latestCheckin.reflectionText && (
                    <p className="text-slate-600 line-clamp-2">“{latestCheckin.reflectionText}”</p>
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-500">No check-in logged yet. Participation is always optional.</p>
              )}

              <div className="text-xs text-slate-600 space-y-1.5 pt-1">
                <div>• {myCheckins.length} voluntary reflection(s) recorded</div>
                <div>
                  • Counsellor trend sharing:{' '}
                  <strong className="text-slate-900">
                    {latestCheckin?.shareSummaryWithCounsellor ? 'Enabled' : 'Private only'}
                  </strong>
                </div>
                <div>• Zero clinical diagnoses or mood scoring</div>
              </div>
            </div>

            <Link
              to="/student/care"
              className="inline-flex items-center justify-between pt-3 border-t border-slate-100 text-xs font-semibold text-emerald-700 hover:text-emerald-900 transition"
            >
              <span>Check In or Request Support</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* CONNECT */}
          <div className="bg-white rounded-2xl p-6 border border-stone-200/90 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                    <Users className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-purple-600 font-semibold">Pillar 03</span>
                    <h2 className="text-lg font-bold text-slate-950 leading-none">CONNECT</h2>
                  </div>
                </div>
                <span className="text-xs font-mono font-semibold text-purple-700">
                  {myJournal.length} journal(s)
                </span>
              </div>

              {latestMessage && (
                <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 space-y-1 text-xs">
                  <div className="flex items-center justify-between text-[11px] text-purple-700">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <Mail className="w-3 h-3" /> {latestMessage.senderName}
                    </span>
                    <span className="text-slate-500">{new Date(latestMessage.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="font-semibold text-slate-900 truncate">{latestMessage.subject}</div>
                  <p className="text-slate-600 line-clamp-2">{latestMessage.body}</p>
                </div>
              )}

              <div className="text-xs text-slate-600 space-y-1.5 pt-1">
                <div>
                  • E-Journal: <strong className="text-slate-900">{myJournal.length}</strong> entries (
                  {sharedJournalCount} shared, {myJournal.length - sharedJournalCount} private)
                </div>
                <div>
                  • Next mentoring session:{' '}
                  <strong className="text-slate-900">
                    {mySessions[0] ? new Date(mySessions[0].scheduledAt).toLocaleDateString() : 'None scheduled'}
                  </strong>
                </div>
              </div>
            </div>

            <Link
              to="/student/connect"
              className="inline-flex items-center justify-between pt-3 border-t border-slate-100 text-xs font-semibold text-purple-700 hover:text-purple-900 transition"
            >
              <span>Open Mentoring & Private E-Journal</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      )}

      {/* TAB 2: GOALS & ACHIEVEMENTS */}
      {activeTab === 'goals' && (
        <section className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white rounded-2xl p-6 border border-stone-200/90 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Target className="w-4 h-4 text-blue-600" />
                Active Growth Goals ({myGoals.length})
              </h2>
              <Link to="/student/learn" className="text-xs font-semibold text-blue-600 hover:underline">
                Update Progress
              </Link>
            </div>
            <div className="space-y-4">
              {myGoals.map((goal) => (
                <div key={goal.id} className="space-y-1.5 pb-3 border-b border-slate-100 last:border-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-mono font-semibold">
                        {goal.pillar}
                      </span>
                      <span className="text-[11px] text-slate-500">Target {goal.targetDate}</span>
                    </div>
                    <span className="text-xs font-mono font-semibold text-slate-700">{goal.progressPct}%</span>
                  </div>
                  <p className="text-sm text-slate-900 font-medium">{goal.title}</p>
                  {(goal.chapterName || goal.topicTitle) && (
                    <div className="text-[11px] font-mono text-slate-500">
                      {goal.chapterName}
                      {goal.topicTitle ? ` · ${goal.topicTitle}` : ''}
                    </div>
                  )}
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        goal.pillar === 'LEARN'
                          ? 'bg-blue-600'
                          : goal.pillar === 'CARE'
                            ? 'bg-emerald-600'
                            : 'bg-purple-600'
                      }`}
                      style={{ width: `${goal.progressPct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 bg-white rounded-2xl p-6 border border-stone-200/90 space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-600" />
              Achievements & Development Timeline
            </h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {myAchievements.map((ach) => (
                <div key={ach.id} className="bg-slate-50 rounded-xl p-3.5 border border-slate-200">
                  <div className="flex items-center justify-between text-[10px] font-mono text-amber-700 font-semibold">
                    <span>{ach.kind.replace('_', ' ').toUpperCase()}</span>
                    <span>{ach.achievedOn}</span>
                  </div>
                  <div className="text-sm font-bold text-slate-900 mt-1">{ach.title}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{ach.issuerOrContext}</div>
                </div>
              ))}
            </div>
            <div className="space-y-2.5 pt-2 border-t border-slate-100">
              {myHistory.map((ev) => (
                <div key={ev.id} className="flex items-start gap-2.5 text-xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-mono text-[10px] text-slate-500 mr-1.5">[{ev.stage}]</span>
                    <span className="font-semibold text-slate-900">{ev.eventTitle}</span>
                    <span className="text-slate-600"> — {ev.eventSummary}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: MENTORING & TICKETS */}
      {activeTab === 'mentoring' && (
        <section className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-stone-200/90 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-purple-600" />
                Upcoming Mentoring ({mySessions.length})
              </h2>
              <Link to="/student/connect" className="text-xs font-semibold text-purple-700 hover:underline">
                Schedule Session
              </Link>
            </div>
            {mySessions.length === 0 ? (
              <p className="text-xs text-slate-500">No upcoming sessions scheduled. Request one in CONNECT.</p>
            ) : (
              <div className="space-y-3">
                {mySessions.map((ms) => (
                  <div key={ms.id} className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-purple-700 font-semibold uppercase">{ms.status}</span>
                      <span className="text-slate-500">{new Date(ms.scheduledAt).toLocaleString()}</span>
                    </div>
                    <div className="text-sm font-bold text-slate-900">{ms.title}</div>
                    <p className="text-xs text-slate-600">{ms.agenda}</p>
                    <div className="text-[11px] text-slate-500 pt-1 inline-flex items-center gap-1">
                      <UserCheck className="w-3 h-3 text-purple-600" /> With {mentor?.fullName} ({ms.durationMinutes} min)
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl p-6 border border-stone-200/90 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <LifeBuoy className="w-4 h-4 text-amber-600" />
                Support Tickets ({myTickets.length})
              </h2>
              <Link to="/student/tickets" className="text-xs font-semibold text-amber-700 hover:underline">
                View / Raise Ticket
              </Link>
            </div>
            {myTickets.length === 0 ? (
              <p className="text-xs text-slate-500">No open tickets.</p>
            ) : (
              <div className="space-y-3">
                {myTickets.map((t) => (
                  <Link
                    key={t.id}
                    to="/student/tickets"
                    className="block rounded-xl p-4 bg-slate-50 hover:bg-slate-100/70 border border-slate-200 transition"
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-amber-700 font-semibold">{t.ticketCode}</span>
                      <span className="text-blue-700 font-semibold">{t.status}</span>
                    </div>
                    <div className="text-sm font-semibold text-slate-900 mt-1">{t.subject}</div>
                    <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">{t.description}</p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* TAB 4: NOTIFICATIONS */}
      {activeTab === 'notifications' && (
        <section className="bg-white rounded-2xl p-6 border border-stone-200/90 space-y-3">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Bell className="w-4 h-4 text-blue-600" />
            All Notifications ({myNotifs.length})
          </h2>
          {myNotifs.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">No notifications right now.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {myNotifs.map((n) => (
                <Link
                  key={n.id}
                  to={n.linkPath}
                  className="block py-3 hover:bg-slate-50 px-3 rounded-xl transition"
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-900">
                    <span>{n.title}</span>
                    <span className="text-[10px] font-mono text-slate-500">{n.pillar}</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
