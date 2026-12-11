import React, { useMemo, useState } from 'react';
import {
  BookMarked,
  CalendarPlus,
  Edit3,
  Eye,
  Lock,
  Mail,
  MessageSquare,
  Send,
  Sparkles,
  Trash2,
  Unlock,
  Users,
} from 'lucide-react';
import { useGrowth360 } from '@/context/Growth360Context';
import { dataService } from '@/services/dataService';

export const StudentConnectPage: React.FC = () => {
  const { session, store, setStore, notify } = useGrowth360();
  const student =
    store.students.find((s) => s.id === session?.studentId || s.userId === session?.userId) ?? store.students[0];
  const mentor = store.staff.find((m) => m.id === student.assignedMentorId) ?? store.staff[1];

  const [tab, setTab] = useState<'mentoring' | 'journal' | 'activities'>('mentoring');

  const [sesTitle, setSesTitle] = useState('');
  const [sesAgenda, setSesAgenda] = useState('');
  const [sesDate, setSesDate] = useState('2026-12-16T15:30');

  const [msgSubject, setMsgSubject] = useState('');
  const [msgBody, setMsgBody] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [jTitle, setJTitle] = useState('');
  const [jContent, setJContent] = useState('');
  const [jMood, setJMood] = useState('');
  const [jShared, setJShared] = useState(false);

  const mySessions = useMemo(
    () => store.mentoringSessions.filter((s) => s.studentId === student.id),
    [store.mentoringSessions, student.id],
  );
  const myMessages = useMemo(
    () => store.messages.filter((m) => m.studentId === student.id),
    [store.messages, student.id],
  );
  const myJournal = useMemo(
    () => store.journalEntries.filter((j) => j.studentId === student.id),
    [store.journalEntries, student.id],
  );
  const myObservations = useMemo(
    () => store.activityObservations.filter((o) => o.studentId === student.id),
    [store.activityObservations, student.id],
  );

  const handleRequestSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sesTitle.trim()) {
      notify('Please give your mentoring session a short topic title.', 'error');
      return;
    }
    setStore(
      dataService.requestMentoringSession(
        student.id,
        mentor.id,
        sesTitle,
        sesAgenda || 'Open discussion on personal growth and study rhythm',
        new Date(sesDate).toISOString(),
      ),
    );
    setSesTitle('');
    setSesAgenda('');
    notify('Mentoring session request sent to your mentor.', 'success');
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgBody.trim()) return;
    setStore(
      dataService.sendDirectMessage(
        student.userId,
        mentor.userId,
        student.fullName,
        student.id,
        msgSubject || 'Student Message',
        msgBody,
      ),
    );
    setMsgSubject('');
    setMsgBody('');
    notify('Message sent to your mentor.', 'success');
  };

  const handleSaveJournal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jTitle.trim() || !jContent.trim()) {
      notify('Add both a title and reflection content for your journal entry.', 'error');
      return;
    }
    if (editingId) {
      setStore(
        dataService.updateJournalEntry(editingId, {
          title: jTitle,
          content: jContent,
          moodTag: jMood,
          isSharedWithMentor: jShared,
        }),
      );
      setEditingId(null);
      notify('Journal entry updated.', 'success');
    } else {
      setStore(dataService.createJournalEntry(student.id, jTitle, jContent, jMood, jShared));
      notify(jShared ? 'Journal saved & shared with mentor.' : 'Private journal entry saved.', 'success');
    }
    setJTitle('');
    setJContent('');
    setJMood('');
    setJShared(false);
  };

  const startEditJournal = (entry: (typeof myJournal)[number]) => {
    setEditingId(entry.id);
    setJTitle(entry.title);
    setJContent(entry.content);
    setJMood(entry.moodTag ?? '');
    setJShared(entry.isSharedWithMentor);
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-purple-700 font-semibold">
            <Users className="w-4 h-4" /> CONNECT Pillar · Mentorship & Personal Voice
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
            Mentoring, Communication & Private E-Journal
          </h1>
        </div>

        <div className="flex flex-wrap p-1 rounded-xl bg-slate-200/70 shrink-0 gap-1">
          <button
            type="button"
            onClick={() => setTab('mentoring')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
              tab === 'mentoring' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Mentorship & Chat
          </button>
          <button
            type="button"
            onClick={() => setTab('journal')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
              tab === 'journal' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Private E-Journal
          </button>
          <button
            type="button"
            onClick={() => setTab('activities')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
              tab === 'activities' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Activities & Milestones
          </button>
        </div>
      </div>

      {tab === 'mentoring' && (
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl p-5 border border-slate-200 space-y-3">
              <div className="text-xs font-mono uppercase tracking-wider text-purple-700 font-semibold">Assigned Mentor</div>
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-purple-600 flex items-center justify-center font-bold text-white">
                  KV
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-950">{mentor.fullName}</h2>
                  <p className="text-xs text-slate-600">{mentor.department}</p>
                </div>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">{mentor.bio}</p>
              <div className="pt-2 border-t border-purple-200/70 space-y-1 text-xs text-slate-600">
                <div className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-purple-600" /> {mentor.email}</div>
                <div>Office Hours: <span className="text-slate-900 font-medium">{mentor.officeHours}</span></div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs space-y-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <CalendarPlus className="w-4 h-4 text-purple-600" />
                Request Mentoring Session
              </h3>
              <form onSubmit={handleRequestSession} className="space-y-3">
                <input
                  type="text"
                  value={sesTitle}
                  onChange={(e) => setSesTitle(e.target.value)}
                  placeholder="Session focus (e.g., Career paths in Robotics)"
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
                />
                <textarea
                  rows={2}
                  value={sesAgenda}
                  onChange={(e) => setSesAgenda(e.target.value)}
                  placeholder="What would you like to talk about?"
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 p-2.5 text-xs text-slate-900"
                />
                <input
                  type="datetime-local"
                  value={sesDate}
                  onChange={(e) => setSesDate(e.target.value)}
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-700"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-xs font-semibold text-white transition"
                >
                  Request Appointment
                </button>
              </form>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-3">
              <h3 className="text-base font-bold text-slate-900 border-b border-slate-200 pb-2">
                Upcoming & Previous Mentoring Sessions
              </h3>
              <div className="space-y-3">
                {mySessions.map((ms) => (
                  <div key={ms.id} className="bg-white rounded-xl p-4 border border-slate-200 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span
                        className={`px-2 py-0.5 rounded uppercase font-semibold ${
                          ms.status === 'confirmed'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : ms.status === 'requested'
                              ? 'bg-amber-50 text-amber-800 border border-amber-200'
                              : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {ms.status}
                      </span>
                      <span className="text-slate-500">{new Date(ms.scheduledAt).toLocaleString()}</span>
                    </div>
                    <div className="text-sm font-bold text-slate-900">{ms.title}</div>
                    <p className="text-xs text-slate-600">{ms.agenda}</p>
                    {ms.sessionNotes && (
                      <p className="text-xs text-purple-900 bg-purple-50 border border-purple-200 rounded-lg p-2.5 mt-1">
                        Mentor Summary: {ms.sessionNotes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs space-y-4">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-purple-600" />
                Direct Communication with Mentor
              </h3>
              <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                {myMessages.map((m) => (
                  <div
                    key={m.id}
                    className={`rounded-xl p-3 border text-xs ${
                      m.senderUserId === student.userId
                        ? 'bg-purple-50 border-purple-200 ml-6'
                        : 'bg-slate-50 border-slate-200 mr-6'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                      <span className="font-semibold text-slate-900">{m.senderName}</span>
                      <span>{new Date(m.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="font-semibold text-slate-900">{m.subject}</div>
                    <p className="text-slate-700 mt-0.5">{m.body}</p>
                  </div>
                ))}
              </div>
              <form onSubmit={handleSendMessage} className="space-y-2 pt-2 border-t border-slate-200">
                <input
                  type="text"
                  value={msgSubject}
                  onChange={(e) => setMsgSubject(e.target.value)}
                  placeholder="Subject"
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={msgBody}
                    onChange={(e) => setMsgBody(e.target.value)}
                    placeholder="Write a message to Dr. Verma..."
                    className="flex-1 rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-xs font-semibold text-white inline-flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" /> Send
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {tab === 'journal' && (
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <BookMarked className="w-4 h-4 text-purple-600" />
                {editingId ? 'Edit Journal Entry' : 'New E-Journal Reflection'}
              </h2>
              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-semibold">
                <Lock className="w-3 h-3" /> Private by Default
              </span>
            </div>

            <form onSubmit={handleSaveJournal} className="space-y-3">
              <input
                type="text"
                value={jTitle}
                onChange={(e) => setJTitle(e.target.value)}
                placeholder="Entry title"
                className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
              />
              <textarea
                rows={6}
                value={jContent}
                onChange={(e) => setJContent(e.target.value)}
                placeholder="Write freely—your thoughts belong to you unless you choose to share an entry..."
                className="w-full rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-900 leading-relaxed"
              />
              <input
                type="text"
                value={jMood}
                onChange={(e) => setJMood(e.target.value)}
                placeholder="Optional tag (e.g., curious, calm, proud)"
                className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
              />
              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <input
                  type="checkbox"
                  checked={jShared}
                  onChange={(e) => setJShared(e.target.checked)}
                  className="accent-purple-600"
                />
                <span>Explicitly share this entry with my mentor (off = strictly private)</span>
              </label>

              <div className="flex gap-2">
                {editingId && (
                  <button
                    type="button"
                    onClick={() => { setEditingId(null); setJTitle(''); setJContent(''); setJMood(''); setJShared(false); }}
                    className="px-4 py-2 rounded-xl bg-slate-100 text-xs text-slate-700"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-xs font-semibold text-white transition"
                >
                  {editingId ? 'Save Changes' : 'Save Journal Entry'}
                </button>
              </div>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-base font-bold text-slate-900 border-b border-slate-200 pb-2">Date-Wise Journal History</h2>
            {myJournal.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">No journal entries yet. Start writing whenever you wish.</p>
            ) : (
              <div className="space-y-3">
                {myJournal.map((entry) => (
                  <div key={entry.id} className="bg-white rounded-2xl p-5 border border-slate-200 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono text-slate-500">{entry.entryDate}</span>
                        {entry.isSharedWithMentor ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-purple-50 border border-purple-200 text-purple-700 text-[10px] font-semibold">
                            <Eye className="w-3 h-3" /> Shared with Mentor
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-semibold">
                            <Lock className="w-3 h-3" /> Strictly Private
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            setStore(
                              dataService.updateJournalEntry(entry.id, {
                                isSharedWithMentor: !entry.isSharedWithMentor,
                              }),
                            )
                          }
                          className="text-xs text-purple-700 hover:text-purple-900 font-medium inline-flex items-center gap-1"
                        >
                          {entry.isSharedWithMentor ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                          <span>{entry.isSharedWithMentor ? 'Make Private' : 'Share'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => startEditJournal(entry)}
                          className="text-slate-400 hover:text-slate-800"
                          aria-label="Edit entry"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setStore(dataService.deleteJournalEntry(entry.id));
                            notify('Journal entry deleted.', 'info');
                          }}
                          className="text-slate-400 hover:text-rose-600"
                          aria-label="Delete entry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900">{entry.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">{entry.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'activities' && (
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 space-y-4">
            <div className="border-b border-slate-200 pb-2">
              <h2 className="text-base font-bold text-slate-900">Classroom Communication Activities</h2>
              <p className="text-xs text-slate-500">
                Every activity supports alternative participation modes (written, paired, or small-group) with zero ranking.
              </p>
            </div>
            <div className="space-y-3">
              {store.communicationActivities.map((act) => (
                <div key={act.id} className="bg-white rounded-xl p-4 border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-purple-700 font-semibold">{act.formatType}</span>
                    <span className="text-slate-500">{act.weekLabel}</span>
                  </div>
                  <div className="text-sm font-bold text-slate-900">{act.title}</div>
                  <p className="text-xs text-slate-600">{act.description}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {act.alternativeFormats.map((alt) => (
                      <span key={alt} className="px-2 py-0.5 rounded bg-slate-100 text-[10px] text-slate-700">
                        Alt: {alt}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 border-b border-slate-200 pb-2">
              <Sparkles className="w-4 h-4 text-purple-600" />
              Your Communication Growth & Observations
            </h2>
            <div className="space-y-3">
              {myObservations.map((obs) => (
                <div key={obs.id} className="bg-white rounded-xl p-4 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-purple-800 font-semibold uppercase">Mode: {obs.participationMode}</span>
                    <span className="text-slate-500">{new Date(obs.observedAt).toLocaleDateString()}</span>
                  </div>
                  {obs.milestoneUnlocked && (
                    <div className="text-xs font-bold text-amber-700">Milestone: {obs.milestoneUnlocked}</div>
                  )}
                  <p className="text-xs text-slate-700">{obs.constructiveObservation}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {obs.strengthsNoted.map((st) => (
                      <span key={st} className="px-2 py-0.5 rounded bg-white border border-purple-200 text-purple-800 text-[10px] font-medium">
                        {st}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
