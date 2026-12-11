import React, { useMemo, useState } from 'react';
import {
  HeartHandshake,
  Lock,
  PhoneCall,
  Send,
  ShieldCheck,
  SkipForward,
  Smile,
  Sparkles,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useGrowth360 } from '@/context/Growth360Context';
import { dataService } from '@/services/dataService';
import type { MoodLabel, SupportRequest } from '@/types/growth360';

const MOODS: Array<{ value: MoodLabel; label: string; emoji: string }> = [
  { value: 'joyful', label: 'Joyful', emoji: '😊' },
  { value: 'calm', label: 'Calm', emoji: '🌿' },
  { value: 'neutral', label: 'Steady', emoji: '☁️' },
  { value: 'tired', label: 'Tired', emoji: '🌙' },
  { value: 'stressed', label: 'Stressed', emoji: '🌊' },
  { value: 'overwhelmed', label: 'Overwhelmed', emoji: '🫧' },
];

const UPLIFTING_MESSAGES = [
  'Reminder: Even calculators throw an error when pushed too fast—take a breath and hydrate!',
  'Plot twist: You do not have to figure out the entire future before Friday.',
  'Small progress counts—even if today’s biggest victory was showing up and drinking water.',
];

export const StudentCarePage: React.FC = () => {
  const { session, store, setStore, notify } = useGrowth360();
  const student =
    store.students.find((s) => s.id === session?.studentId || s.userId === session?.userId) ?? store.students[0];

  const [mood, setMood] = useState<MoodLabel>('calm');
  const [energy, setEnergy] = useState<number>(4);
  const [reflection, setReflection] = useState('');
  const [shareCounsellor, setShareCounsellor] = useState(true);

  const [reqTopic, setReqTopic] = useState('');
  const [reqMessage, setReqMessage] = useState('');
  const [reqChannel, setReqChannel] = useState<SupportRequest['preferredChannel']>('private_chat');
  const [reqUrgent, setReqUrgent] = useState(false);

  const myCheckins = useMemo(
    () =>
      store.wellbeingCheckins
        .filter((c) => c.studentId === student.id)
        .sort((a, b) => a.checkinDate.localeCompare(b.checkinDate)),
    [store.wellbeingCheckins, student.id],
  );

  const myRequests = useMemo(
    () => store.supportRequests.filter((r) => r.studentId === student.id),
    [store.supportRequests, student.id],
  );

  const chartData = useMemo(() => {
    return myCheckins
      .filter((c) => !c.skipped)
      .slice(-10)
      .map((c) => ({
        date: c.checkinDate.slice(5),
        energy: c.energyLevel ?? 3,
      }));
  }, [myCheckins]);

  const today = new Date().toISOString().slice(0, 10);
  const todayCheckin = myCheckins.find((c) => c.checkinDate === today);
  const positiveMsg = UPLIFTING_MESSAGES[new Date().getDay() % UPLIFTING_MESSAGES.length];

  const handleCheckin = (e: React.FormEvent) => {
    e.preventDefault();
    setStore(
      dataService.submitWellbeingCheckin(student.id, {
        skipped: false,
        moodLabel: mood,
        energyLevel: energy,
        reflectionText: reflection,
        shareSummaryWithCounsellor: shareCounsellor,
      }),
    );
    setReflection('');
    notify('Daily reflection saved privately. Thank you for checking in with yourself.', 'success');
  };

  const handleSkipToday = () => {
    setStore(
      dataService.submitWellbeingCheckin(student.id, {
        skipped: true,
        shareSummaryWithCounsellor: false,
      }),
    );
    notify('Check-in skipped for today—participation is always voluntary.', 'info');
  };

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqTopic.trim() || !reqMessage.trim()) {
      notify('Please share a short topic and message so our designated counsellor knows how to help.', 'error');
      return;
    }
    setStore(dataService.createSupportRequest(student.id, reqTopic, reqMessage, reqChannel, reqUrgent));
    setReqTopic('');
    setReqMessage('');
    setReqUrgent(false);
    notify('Confidential support request sent to your designated counsellor.', 'success');
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-700 font-semibold">
              <HeartHandshake className="w-4 h-4" /> CARE Pillar · Safe & Voluntary Space
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
              How was your day today?
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl">
              A gentle, judgement-free corner to check in with yourself. Participation is completely voluntary—you can
              skip anytime, and nothing here diagnoses or labels you.
            </p>
          </div>
          <div className="bg-white rounded-xl p-3.5 border border-slate-200 max-w-xs text-xs text-slate-700">
            <div className="font-semibold flex items-center gap-1.5 text-emerald-700">
              <Lock className="w-3.5 h-3.5" /> Confidential by Default
            </div>
            <p className="mt-1 text-slate-600">
              Unshared reflections stay private to you. Teachers cannot view confidential CARE notes.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-3.5 border border-emerald-200 flex items-center gap-3 text-sm text-emerald-900">
          <Smile className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{positiveMsg}</span>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Voluntary Daily Check-In */}
        <div className="lg:col-span-6 bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Voluntary Daily Check-In</h2>
            <button
              type="button"
              onClick={handleSkipToday}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-700 transition"
            >
              <SkipForward className="w-3.5 h-3.5" /> Skip Today
            </button>
          </div>

          {todayCheckin?.skipped && (
            <div className="rounded-xl p-3 bg-slate-50 border border-slate-200 text-xs text-slate-600">
              You chose to skip today’s check-in. You can still submit one later or reach out to a counsellor anytime.
            </div>
          )}

          <form onSubmit={handleCheckin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-2">Pick what best matches today</label>
              <div className="grid grid-cols-3 gap-2">
                {MOODS.map((m) => (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() => setMood(m.value)}
                    className={`p-3 rounded-xl border text-center transition ${
                      mood === m.value
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <div className="text-xl">{m.emoji}</div>
                    <div className="text-xs mt-1">{m.label}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs text-slate-700 mb-1.5">
                <span>Energy level today</span>
                <span className="font-mono font-semibold text-emerald-700">{energy} / 5</span>
              </div>
              <input
                type="range"
                min={1}
                max={5}
                value={energy}
                onChange={(e) => setEnergy(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Optional self-reflection (anything on your mind?)
              </label>
              <textarea
                rows={3}
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                placeholder="Optional: What gave you energy today, or what felt heavy?"
                className="w-full rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-900 placeholder:text-slate-400"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={shareCounsellor}
                onChange={(e) => setShareCounsellor(e.target.checked)}
                className="rounded accent-emerald-600"
              />
              <span>Allow designated counsellor (Ananya Sen) to view my mood trend</span>
            </label>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition"
            >
              Save Today’s Check-In
            </button>
          </form>
        </div>

        {/* Confidential Support Request & Urgent Pathway */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Private Support Request (Counsellor Only)
            </h2>
            <p className="text-xs text-slate-600">
              You can request a private conversation anytime regardless of your mood check-in history.
            </p>
            <form onSubmit={handleSupportSubmit} className="space-y-3">
              <input
                type="text"
                value={reqTopic}
                onChange={(e) => setReqTopic(e.target.value)}
                placeholder="Topic (e.g., exam overwhelm, peer conflict, sleep routine)"
                className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
              />
              <textarea
                rows={3}
                value={reqMessage}
                onChange={(e) => setReqMessage(e.target.value)}
                placeholder="Share as much or as little as feels comfortable..."
                className="w-full rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-900"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <select
                  value={reqChannel}
                  onChange={(e) => setReqChannel(e.target.value as SupportRequest['preferredChannel'])}
                  className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-700"
                >
                  <option value="private_chat">Private Chat</option>
                  <option value="in_person">In-Person Confidential Room</option>
                  <option value="audio_call">Audio Check-in</option>
                </select>
                <label className="flex items-center gap-2 text-xs text-amber-800 font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={reqUrgent}
                    onChange={(e) => setReqUrgent(e.target.checked)}
                    className="accent-amber-600"
                  />
                  <span>Need prompt human response</span>
                </label>
              </div>
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-semibold transition"
              >
                <Send className="w-3.5 h-3.5" /> Send Confidential Request
              </button>
            </form>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-rose-200 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-rose-800">
              <PhoneCall className="w-4 h-4 text-rose-600" />
              Immediate Human Support Pathway
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              If you are experiencing an urgent crisis or feel unsafe right now, please reach out directly to a trusted
              adult, your school counsellor’s Confidential Suite (Ext. 309), or a local 24/7 youth support helpline
              (e.g., Tele-MANAS 14416 in India, 988 in US/Canada, or local emergency services).
            </p>
          </div>
        </div>
      </div>

      {/* Historical Mood & Energy Trend + Active Support Requests */}
      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">Your Personal Energy & Reflection Rhythm</h2>
              <p className="text-xs text-slate-500">Self-reported daily energy (1–5) · For personal reflection only, never clinical scoring</p>
            </div>
            <span className="text-[11px] font-mono text-emerald-700 font-semibold inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> Non-Diagnostic
            </span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="careEnergyLight" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#059669" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#059669" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
                <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} stroke="#64748b" fontSize={12} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '10px', fontSize: '12px', color: '#0f172a' }}
                />
                <Area type="monotone" dataKey="energy" name="Energy Level" stroke="#059669" fill="url(#careEnergyLight)" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-200 pb-2">Your Confidential Support Requests</h2>
          {myRequests.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">No active support requests. Whenever you want someone to listen, this space is open.</p>
          ) : (
            <div className="space-y-2.5">
              {myRequests.map((req) => (
                <div key={req.id} className="bg-white rounded-xl p-4 border border-slate-200 space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-emerald-700 font-semibold">{req.status}</span>
                    <span className="text-slate-500">{req.preferredChannel.replace('_', ' ')}</span>
                  </div>
                  <div className="text-sm font-bold text-slate-900">{req.topic}</div>
                  <p className="text-xs text-slate-600">{req.studentMessage}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
