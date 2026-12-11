import React, { useState } from 'react';
import { CalendarCheck, MessageSquarePlus, Plus, Sparkles, Users } from 'lucide-react';
import { useGrowth360 } from '@/context/Growth360Context';
import { dataService } from '@/services/dataService';
import type { ActivityObservation, CommunicationFormat } from '@/types/growth360';

const FORMAT_OPTIONS: CommunicationFormat[] = [
  'Speak for 60 Seconds',
  'Pair and Share',
  'Idea Exchange',
  'Group Discussions',
  'Real-World Role Play',
  'Written Reflection',
  'Small-Group Dialogue',
];

export const StaffConnectPage: React.FC = () => {
  const { session, store, setStore, notify } = useGrowth360();

  const [title, setTitle] = useState('');
  const [formatType, setFormatType] = useState<CommunicationFormat>('Pair and Share');
  const [altText, setAltText] = useState('Written Reflection, Paired 1-on-1 Dialogue');
  const [description, setDescription] = useState('');
  const [weekLabel, setWeekLabel] = useState('Week 13');

  const [obsActivityId, setObsActivityId] = useState(store.communicationActivities[0]?.id ?? 'act-1');
  const [obsStudentId, setObsStudentId] = useState(store.students[0]?.id ?? 'stu-01');
  const [obsMode, setObsMode] = useState<ActivityObservation['participationMode']>('paired');
  const [obsStrengths, setObsStrengths] = useState('Active listening, Clear examples');
  const [obsText, setObsText] = useState('');
  const [obsMilestone, setObsMilestone] = useState('');

  const [sessionNotes, setSessionNotes] = useState<Record<string, string>>({});

  const handleCreateActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      notify('Provide an activity title and prompt description.', 'error');
      return;
    }
    const alts = altText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    setStore(
      dataService.createCommunicationActivity(
        'cls-10a',
        title,
        formatType,
        alts.length > 0 ? alts : ['Written Reflection'],
        description,
        weekLabel,
      ),
    );
    setTitle('');
    setDescription('');
    notify('Communication activity published with alternative participation modes.', 'success');
  };

  const handleAddObservation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!obsText.trim()) return;
    const strengths = obsStrengths
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    setStore(
      dataService.addActivityObservation(
        obsActivityId,
        obsStudentId,
        session?.fullName ?? 'Staff Mentor',
        obsMode,
        strengths,
        obsText,
        obsMilestone,
      ),
    );
    setObsText('');
    setObsMilestone('');
    notify('Communication observation & milestone recorded.', 'success');
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-6 space-y-1.5">
        <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-purple-700 font-semibold">
          <Users className="w-4 h-4" /> Staff CONNECT Management · Inclusive Communication
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
          Communication Activities, Mentoring & Milestones
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl">
          Create weekly communication activities with written, paired, or small-group alternatives, manage mentoring
          appointments, and record strengths—never ranking students by speaking frequency.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Plus className="w-4 h-4 text-purple-600" /> Create Classroom Communication Activity
          </h2>
          <form onSubmit={handleCreateActivity} className="space-y-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Activity title"
              className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={formatType}
                onChange={(e) => setFormatType(e.target.value as CommunicationFormat)}
                className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
              >
                {FORMAT_OPTIONS.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
              <input
                type="text"
                value={weekLabel}
                onChange={(e) => setWeekLabel(e.target.value)}
                placeholder="Week label"
                className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
              />
            </div>
            <input
              type="text"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Alternative formats (comma-separated)"
              className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
            />
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Prompt description..."
              className="w-full rounded-xl bg-slate-50 border border-slate-200 p-2.5 text-xs text-slate-900"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-xs font-semibold text-white transition"
            >
              Assign Activity
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <MessageSquarePlus className="w-4 h-4 text-purple-600" /> Record Student Strength & Participation Observation
          </h2>
          <form onSubmit={handleAddObservation} className="space-y-3">
            <div className="grid sm:grid-cols-3 gap-2.5">
              <select
                value={obsActivityId}
                onChange={(e) => setObsActivityId(e.target.value)}
                className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
              >
                {store.communicationActivities.map((a) => (
                  <option key={a.id} value={a.id}>{a.title}</option>
                ))}
              </select>
              <select
                value={obsStudentId}
                onChange={(e) => setObsStudentId(e.target.value)}
                className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
              >
                {store.students.map((s) => (
                  <option key={s.id} value={s.id}>{s.fullName} ({s.rollNumber})</option>
                ))}
              </select>
              <select
                value={obsMode}
                onChange={(e) => setObsMode(e.target.value as ActivityObservation['participationMode'])}
                className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
              >
                <option value="verbal">Verbal</option>
                <option value="paired">Paired Discussion</option>
                <option value="written">Written Reflection</option>
                <option value="small_group">Small Group</option>
              </select>
            </div>
            <div className="grid sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={obsStrengths}
                onChange={(e) => setObsStrengths(e.target.value)}
                placeholder="Strengths noted (comma-separated)"
                className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
              />
              <input
                type="text"
                value={obsMilestone}
                onChange={(e) => setObsMilestone(e.target.value)}
                placeholder="Optional milestone unlocked"
                className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
              />
            </div>
            <textarea
              rows={2}
              value={obsText}
              onChange={(e) => setObsText(e.target.value)}
              placeholder="Constructive observation focusing on confidence, clarity, or empathy..."
              className="w-full rounded-xl bg-slate-50 border border-slate-200 p-2.5 text-xs text-slate-900"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-xs font-semibold text-white"
            >
              Save Observation
            </button>
          </form>

          <div className="pt-3 border-t border-slate-200 space-y-2 max-h-48 overflow-y-auto">
            {store.activityObservations.slice(0, 5).map((o) => {
              const stu = store.students.find((s) => s.id === o.studentId);
              return (
                <div key={o.id} className="rounded-xl p-3 bg-slate-50 border border-slate-200 text-xs">
                  <div className="flex items-center justify-between text-purple-700 font-semibold">
                    <span>{stu?.fullName} · Mode: {o.participationMode}</span>
                    {o.milestoneUnlocked && (
                      <span className="inline-flex items-center gap-1 text-amber-700">
                        <Sparkles className="w-3 h-3" /> {o.milestoneUnlocked}
                      </span>
                    )}
                  </div>
                  <p className="text-slate-600 mt-1">{o.constructiveObservation}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 border-b border-slate-200 pb-2">
          <CalendarCheck className="w-4 h-4 text-purple-600" />
          Mentoring Appointments & Session Notes
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          {store.mentoringSessions.map((ms) => {
            const stu = store.students.find((s) => s.id === ms.studentId);
            return (
              <div key={ms.id} className="bg-white rounded-xl p-4 border border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-purple-700 font-semibold uppercase">{ms.status}</span>
                  <span className="text-slate-500">{new Date(ms.scheduledAt).toLocaleString()}</span>
                </div>
                <div className="text-sm font-bold text-slate-900">
                  {stu?.fullName} — {ms.title}
                </div>
                <p className="text-xs text-slate-600">{ms.agenda}</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={sessionNotes[ms.id] ?? ms.sessionNotes ?? ''}
                    onChange={(e) => setSessionNotes((p) => ({ ...p, [ms.id]: e.target.value }))}
                    placeholder="Session summary notes..."
                    className="flex-1 rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900"
                  />
                  {ms.status === 'requested' && (
                    <button
                      type="button"
                      onClick={() => {
                        setStore(dataService.updateMentoringSessionStatus(ms.id, 'confirmed', sessionNotes[ms.id]));
                        notify('Mentoring session confirmed.', 'success');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 text-xs font-semibold text-white"
                    >
                      Confirm
                    </button>
                  )}
                  {ms.status !== 'completed' && (
                    <button
                      type="button"
                      onClick={() => {
                        setStore(dataService.updateMentoringSessionStatus(ms.id, 'completed', sessionNotes[ms.id]));
                        notify('Session marked completed.', 'success');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-purple-600 text-xs font-semibold text-white"
                    >
                      Complete
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
