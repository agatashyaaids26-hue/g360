import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Clock,
  Compass,
  HeartHandshake,
  History,
  Lock,
  Plus,
  Rocket,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useGrowth360 } from '@/context/Growth360Context';
import { accessControl } from '@/services/accessControl';
import { dataService } from '@/services/dataService';
import type { DevelopmentStage, Pillar } from '@/types/growth360';

type ProfileTab = 'timeline' | 'learn' | 'care' | 'connect' | 'achievements';

export const StaffStudentProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { session, store, setStore, notify } = useGrowth360();

  const student = store.students.find((s) => s.id === id);
  const [profileTab, setProfileTab] = useState<ProfileTab>('timeline');
  const [stageTab, setStageTab] = useState<'ALL' | DevelopmentStage>('ALL');
  const [obsTitle, setObsTitle] = useState('');
  const [obsSummary, setObsSummary] = useState('');
  const [obsPillar, setObsPillar] = useState<Pillar>('LEARN');
  const [goalTitle, setGoalTitle] = useState('');
  const [goalPillar, setGoalPillar] = useState<Pillar>('CONNECT');

  const canViewCare = student ? accessControl.canViewConfidentialCare(session, student.id) : false;
  const canViewCareSummary = student ? accessControl.canViewCareSummary(session, student) : false;

  const responses = useMemo(
    () => (student ? store.learningResponses.filter((r) => r.studentId === student.id) : []),
    [store.learningResponses, student],
  );
  const interests = useMemo(
    () => (student ? store.interests.filter((i) => i.studentId === student.id) : []),
    [store.interests, student],
  );
  const achievements = useMemo(
    () => (student ? store.achievements.filter((a) => a.studentId === student.id) : []),
    [store.achievements, student],
  );
  const goals = useMemo(
    () => (student ? store.growthGoals.filter((g) => g.studentId === student.id) : []),
    [store.growthGoals, student],
  );
  const checkins = useMemo(
    () => (student ? store.wellbeingCheckins.filter((w) => w.studentId === student.id && !w.skipped) : []),
    [store.wellbeingCheckins, student],
  );
  const supportRequests = useMemo(
    () => (student ? store.supportRequests.filter((r) => r.studentId === student.id) : []),
    [store.supportRequests, student],
  );
  const sharedJournals = useMemo(
    () =>
      student
        ? store.journalEntries.filter(
            (j) => j.studentId === student.id && accessControl.canViewJournalEntry(session, student.id, j.isSharedWithMentor),
          )
        : [],
    [store.journalEntries, student, session],
  );
  const timeline = useMemo(
    () =>
      student
        ? store.progressHistory.filter((h) => {
            if (h.studentId !== student.id) return false;
            if (h.isConfidential && !canViewCare) return false;
            if (stageTab !== 'ALL' && h.stage !== stageTab) return false;
            return true;
          })
        : [],
    [store.progressHistory, student, canViewCare, stageTab],
  );

  if (!student) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
        <p className="text-slate-600">Student profile not found.</p>
        <Link to="/staff" className="text-sm text-blue-600 hover:underline">Back to Directory</Link>
      </div>
    );
  }

  const subjectBars = store.subjects.map((sub) => {
    const subTopics = store.topics.filter((t) => t.subjectId === sub.id);
    const subResps = subTopics.map((t) => responses.find((r) => r.topicId === t.id)?.clarity ?? 'clear');
    return {
      subject: sub.code,
      clear: subResps.filter((c) => c === 'clear').length,
      needsAttention: subResps.filter((c) => c !== 'clear').length,
    };
  });

  const handleAddObservation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!obsTitle.trim() || !obsSummary.trim()) return;
    setStore(
      dataService.addProgressEvent({
        studentId: student.id,
        pillar: obsPillar,
        stage: 'PRESENT',
        eventTitle: obsTitle,
        eventSummary: `${obsSummary} (by ${session?.fullName ?? 'Staff'})`,
        isConfidential: false,
      }),
    );
    setObsTitle('');
    setObsSummary('');
    notify('Constructive observation added to unified profile.', 'success');
  };

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    setStore(
      dataService.addGrowthGoal(
        student.id,
        goalPillar,
        goalTitle,
        '2027-01-15',
        session?.role ?? 'mentor',
      ),
    );
    setGoalTitle('');
    notify('Future development goal added.', 'success');
  };

  const tabs: Array<{ id: ProfileTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'timeline', label: 'Past · Present · Future', icon: History },
    { id: 'learn', label: 'LEARN & Observations', icon: BookOpen },
    { id: 'care', label: 'CARE Context', icon: HeartHandshake },
    { id: 'connect', label: 'CONNECT & Goals', icon: Users },
    { id: 'achievements', label: 'Achievements', icon: Award },
  ];

  return (
    <div className="space-y-7">
      <div className="flex items-center justify-between">
        <Link to="/staff" className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 hover:text-slate-950">
          <ArrowLeft className="w-4 h-4" /> Back to Student Directory
        </Link>
        <span className="px-3 py-1 rounded-full bg-white border border-slate-200 text-[11px] font-mono text-slate-600">
          Holistic Profile · No Overall Worth Score
        </span>
      </div>

      {/* Student Header */}
      <div className="bg-white rounded-2xl p-6 border border-stone-200/90 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-slate-900 flex items-center justify-center text-xl font-bold text-white shadow-xs">
            {student.avatarInitials}
          </div>
          <div>
            <div className="text-xs font-mono text-slate-500">
              {student.studentUid} · Section {student.gradeSection} · Roll {student.rollNumber}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">{student.fullName}</h1>
            <p className="text-xs text-slate-500">{student.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {interests.slice(0, 3).map((int) => (
            <span key={int.id} className="px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs text-slate-800 font-medium">
              {int.title}
            </span>
          ))}
        </div>
      </div>

      {/* Organised Profile Tab Bar */}
      <div className="border-b border-stone-200 flex items-center gap-1 overflow-x-auto">
        {tabs.map((t) => {
          const Icon = t.icon;
          const isActive = profileTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setProfileTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 whitespace-nowrap transition ${
                isActive
                  ? 'border-slate-900 text-slate-950'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: TIMELINE */}
      {profileTab === 'timeline' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-950">Unified Development Journey</h2>
            <div className="flex gap-1 p-1 rounded-xl bg-stone-200/70">
              {(['ALL', 'PAST', 'PRESENT', 'FUTURE'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStageTab(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    stageTab === s ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl p-5 border border-slate-200 space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-blue-700 font-semibold">
                <History className="w-4 h-4" /> PAST Foundation
              </div>
              {achievements.filter((a) => a.stage === 'PAST').map((a) => (
                <div key={a.id} className="text-xs text-slate-600 border-l-2 border-blue-400 pl-2.5">
                  <div className="font-semibold text-slate-900">{a.title}</div>
                  <div className="text-slate-500">{a.issuerOrContext} ({a.achievedOn})</div>
                </div>
              ))}
              {timeline.filter((t) => t.stage === 'PAST').map((t) => (
                <div key={t.id} className="text-xs text-slate-600 border-l-2 border-slate-300 pl-2.5">
                  <div className="font-semibold text-slate-900">{t.eventTitle}</div>
                  <div className="text-slate-500">{t.eventSummary}</div>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-200 space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-700 font-semibold">
                <Clock className="w-4 h-4" /> PRESENT Momentum
              </div>
              <div className="text-xs text-slate-600">
                <strong className="text-slate-900">{responses.filter((r) => r.clarity === 'clear').length}</strong> topics clear ·{' '}
                <strong className="text-amber-700">{responses.filter((r) => r.clarity !== 'clear').length}</strong> flagged for revision/help.
              </div>
              {timeline.filter((t) => t.stage === 'PRESENT').slice(0, 4).map((t) => (
                <div key={t.id} className="text-xs text-slate-600 border-l-2 border-emerald-400 pl-2.5">
                  <div className="font-semibold text-slate-900">{t.eventTitle}</div>
                  <div className="text-slate-500">{t.eventSummary}</div>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-200 space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-purple-700 font-semibold">
                <Rocket className="w-4 h-4" /> FUTURE Aspirations & Goals
              </div>
              {goals.map((g) => (
                <div key={g.id} className="text-xs text-slate-600 border-l-2 border-purple-400 pl-2.5">
                  <div className="font-semibold text-slate-900">{g.title}</div>
                  <div className="text-slate-500">{g.pillar} · {g.progressPct}% · Target {g.targetDate}</div>
                </div>
              ))}
              {interests.filter((i) => i.category === 'aspiration' || i.category === 'career_interest').map((i) => (
                <div key={i.id} className="text-xs text-purple-800 font-medium">
                  <Compass className="w-3 h-3 inline mr-1" /> {i.title}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LEARN & OBSERVATIONS */}
      {profileTab === 'learn' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-3">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-600" /> Subject Clarity Overview
            </h3>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={subjectBars} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="subject" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', fontSize: '12px', color: '#0f172a' }} />
                  <Bar dataKey="clear" name="Clear" fill="#2563eb" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="needsAttention" name="Needs Revision/Help" fill="#d97706" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-600" /> Record Constructive Staff Observation
            </h3>
            <form onSubmit={handleAddObservation} className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <select
                  value={obsPillar}
                  onChange={(e) => setObsPillar(e.target.value as Pillar)}
                  className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
                >
                  <option value="LEARN">LEARN</option>
                  <option value="CONNECT">CONNECT</option>
                </select>
                <input
                  type="text"
                  value={obsTitle}
                  onChange={(e) => setObsTitle(e.target.value)}
                  placeholder="Observation headline"
                  className="col-span-2 rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
                />
              </div>
              <textarea
                rows={4}
                value={obsSummary}
                onChange={(e) => setObsSummary(e.target.value)}
                placeholder="Strength-focused, actionable observation..."
                className="w-full rounded-xl bg-slate-50 border border-slate-200 p-2.5 text-xs text-slate-900"
              />
              <button type="submit" className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white">
                Save Observation
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 3: CARE CONTEXT */}
      {profileTab === 'care' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <HeartHandshake className="w-4 h-4 text-emerald-600" /> CARE Well-Being Context
            </h3>
            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-700 font-semibold">
              <Lock className="w-3 h-3" /> {canViewCare ? 'Counsellor Cleared' : 'Restricted'}
            </span>
          </div>

          {canViewCare ? (
            <div className="space-y-2.5 text-xs">
              <p className="text-slate-700">
                {checkins.length} recent voluntary check-in(s). Support requests: {supportRequests.length}.
              </p>
              {checkins.slice(0, 5).map((c) => (
                <div key={c.id} className="rounded-xl p-3 bg-slate-50 border border-slate-200">
                  <span className="font-mono text-emerald-700 font-semibold">{c.checkinDate}</span> · Mood:{' '}
                  <strong className="text-slate-900 capitalize">{c.moodLabel}</strong> (Energy {c.energyLevel}/5)
                  {c.reflectionText && <p className="text-slate-600 mt-1">{c.reflectionText}</p>}
                </div>
              ))}
            </div>
          ) : canViewCareSummary ? (
            <p className="text-xs text-slate-700">
              Student opted in to share a high-level non-confidential summary: {checkins.length} recent check-in(s)
              recorded. Detailed reflections remain restricted to designated counsellors.
            </p>
          ) : (
            <div className="rounded-xl p-4 bg-slate-50 border border-slate-200 text-xs text-slate-600">
              Confidential CARE check-ins and support notes are hidden for your current role (
              <strong className="text-slate-900 uppercase">{session?.role}</strong>). Only cleared Counsellors can
              view confidential well-being records.
            </div>
          )}
        </div>
      )}

      {/* TAB 4: CONNECT & GOALS */}
      {profileTab === 'connect' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-4 h-4 text-purple-600" /> Shared E-Journal & Future Goal Assignment
          </h3>
          {sharedJournals.length === 0 ? (
            <p className="text-xs text-slate-500">
              No journal entries have been explicitly shared by {student.fullName.split(' ')[0]}. Private entries
              remain strictly hidden.
            </p>
          ) : (
            <div className="space-y-2">
              {sharedJournals.map((j) => (
                <div key={j.id} className="rounded-xl p-3 bg-slate-50 border border-slate-200 text-xs">
                  <div className="font-semibold text-slate-900">{j.title} ({j.entryDate})</div>
                  <p className="text-slate-700 mt-1">{j.content}</p>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handleAddGoal} className="pt-3 border-t border-slate-200 flex gap-2">
            <select
              value={goalPillar}
              onChange={(e) => setGoalPillar(e.target.value as Pillar)}
              className="rounded-xl bg-slate-50 border border-slate-200 px-2.5 py-2 text-xs text-slate-900"
            >
              <option value="LEARN">LEARN</option>
              <option value="CONNECT">CONNECT</option>
            </select>
            <input
              type="text"
              value={goalTitle}
              onChange={(e) => setGoalTitle(e.target.value)}
              placeholder="Assign next-step goal..."
              className="flex-1 rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-xs font-semibold text-white inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Goal
            </button>
          </form>
        </div>
      )}

      {/* TAB 5: ACHIEVEMENTS */}
      {profileTab === 'achievements' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-600" /> Recorded Achievements & Certifications
          </h3>
          <div className="grid sm:grid-cols-2 gap-3">
            {achievements.map((a) => (
              <div key={a.id} className="rounded-xl p-4 bg-slate-50 border border-slate-200 text-xs">
                <div className="font-mono text-[10px] text-amber-700 font-semibold">{a.kind.replace('_', ' ').toUpperCase()}</div>
                <div className="font-bold text-slate-900 mt-1">{a.title}</div>
                <div className="text-slate-500 mt-0.5">{a.issuerOrContext} · {a.achievedOn}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
