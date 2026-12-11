import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  HelpCircle,
  Plus,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useGrowth360 } from '@/context/Growth360Context';
import { dataService } from '@/services/dataService';
import type { ClarityLevel, InterestCategory, StudentAchievement } from '@/types/growth360';

const CLARITY_OPTIONS: Array<{ value: ClarityLevel; label: string; style: string }> = [
  { value: 'clear', label: 'Clear', style: 'bg-blue-600 text-white border-blue-600' },
  { value: 'needs_revision', label: 'Needs Revision', style: 'bg-amber-100 text-amber-900 border-amber-300' },
  { value: 'difficult', label: 'Difficult', style: 'bg-rose-100 text-rose-900 border-rose-300' },
  { value: 'help_requested', label: 'Ask Teacher', style: 'bg-purple-600 text-white border-purple-600' },
];

export const StudentLearnPage: React.FC = () => {
  const { session, store, setStore, notify } = useGrowth360();
  const student =
    store.students.find((s) => s.id === session?.studentId || s.userId === session?.userId) ?? store.students[0];

  const [activeTab, setActiveTab] = useState<'academic' | 'personal'>('academic');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('all');
  const [helpTopicId, setHelpTopicId] = useState<string | null>(null);
  const [helpQuestion, setHelpQuestion] = useState('');

  const [intCategory, setIntCategory] = useState<InterestCategory>('hobby');
  const [intTitle, setIntTitle] = useState('');
  const [intDesc, setIntDesc] = useState('');

  const [achKind, setAchKind] = useState<StudentAchievement['kind']>('non_academic');
  const [achTitle, setAchTitle] = useState('');
  const [achIssuer, setAchIssuer] = useState('');

  const [goalSubjectId, setGoalSubjectId] = useState<string>(store.subjects[0]?.id ?? 'sub-math');
  const [goalTopicId, setGoalTopicId] = useState<string>('custom');
  const [goalCustomChapter, setGoalCustomChapter] = useState('');
  const [goalCustomTopic, setGoalCustomTopic] = useState('');
  const [goalTitle, setGoalTitle] = useState('');
  const [goalDate, setGoalDate] = useState('2026-12-30');

  const myResponses = useMemo(
    () => store.learningResponses.filter((r) => r.studentId === student.id),
    [store.learningResponses, student.id],
  );
  const myInterests = useMemo(
    () => store.interests.filter((i) => i.studentId === student.id),
    [store.interests, student.id],
  );
  const myAchievements = useMemo(
    () => store.achievements.filter((a) => a.studentId === student.id),
    [store.achievements, student.id],
  );
  const myGoals = useMemo(
    () => store.growthGoals.filter((g) => g.studentId === student.id && g.pillar === 'LEARN'),
    [store.growthGoals, student.id],
  );

  const subjectChartData = useMemo(() => {
    return store.subjects.map((sub) => {
      const subTopics = store.topics.filter((t) => t.subjectId === sub.id);
      const subResps = subTopics
        .map((t) => myResponses.find((r) => r.topicId === t.id)?.clarity ?? 'clear')
        .filter(Boolean);
      return {
        subject: sub.name.split(' ')[0],
        clear: subResps.filter((c) => c === 'clear').length,
        revision: subResps.filter((c) => c === 'needs_revision').length,
        difficultOrHelp: subResps.filter((c) => c === 'difficult' || c === 'help_requested').length,
      };
    });
  }, [store.subjects, store.topics, myResponses]);

  const filteredTopics = useMemo(
    () =>
      selectedSubjectId === 'all'
        ? store.topics
        : store.topics.filter((t) => t.subjectId === selectedSubjectId),
    [store.topics, selectedSubjectId],
  );

  const handleClarityChange = (topicId: string, clarity: ClarityLevel) => {
    if (clarity === 'help_requested') {
      setHelpTopicId(topicId);
      setHelpQuestion('');
      return;
    }
    const next = dataService.upsertLearningResponse(student.id, topicId, clarity, false);
    setStore(next);
    notify('Learning clarity saved.', 'success');
  };

  const submitHelpRequest = (topicId: string) => {
    if (!helpQuestion.trim()) {
      notify('Please briefly describe what feels confusing so your teacher can help.', 'error');
      return;
    }
    const next = dataService.upsertLearningResponse(student.id, topicId, 'help_requested', true, helpQuestion);
    setStore(next);
    setHelpTopicId(null);
    setHelpQuestion('');
    notify('Individual clarification request sent to your subject teacher.', 'success');
  };

  const handleAddInterest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!intTitle.trim()) return;
    setStore(dataService.addInterest(student.id, intCategory, intTitle, intDesc));
    setIntTitle('');
    setIntDesc('');
    notify('Personal interest saved to your LEARN profile.', 'success');
  };

  const handleAddAchievement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!achTitle.trim()) return;
    setStore(
      dataService.addAchievement(
        student.id,
        achKind,
        achTitle,
        achIssuer || 'Self-recorded milestone',
        new Date().toISOString().slice(0, 10),
      ),
    );
    setAchTitle('');
    setAchIssuer('');
    notify('Achievement added to your development timeline.', 'success');
  };

  const goalSubjectTopics = useMemo(
    () => store.topics.filter((t) => t.subjectId === goalSubjectId),
    [store.topics, goalSubjectId],
  );

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    const pickedTopic = goalSubjectTopics.find((t) => t.id === goalTopicId);
    const chapterName = pickedTopic ? pickedTopic.chapterName : goalCustomChapter.trim();
    const topicTitle = pickedTopic ? pickedTopic.title : goalCustomTopic.trim();
    setStore(
      dataService.addGrowthGoal(student.id, 'LEARN', goalTitle, goalDate, 'student', {
        subjectId: goalSubjectId,
        chapterName,
        topicId: pickedTopic?.id,
        topicTitle,
      }),
    );
    setGoalTitle('');
    setGoalCustomChapter('');
    setGoalCustomTopic('');
    notify('Personal improvement goal linked to chapter & topic.', 'success');
  };

  const revisionTopicsCount = myResponses.filter((r) => r.clarity !== 'clear').length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-blue-600 font-semibold">
            <BookOpen className="w-4 h-4" /> LEARN Pillar · Understanding Beyond Marks
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
            Concept Clarity, Strengths & Aspirations
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Flag topics needing revision without fear of judgement, and celebrate your creative, athletic, and career
            interests alongside academic growth.
          </p>
        </div>

        <div className="flex p-1 rounded-xl bg-slate-200/70 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('academic')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
              activeTab === 'academic' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Academic Clarity & Goals
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('personal')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
              activeTab === 'personal' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Interests, Talents & Dreams
          </button>
        </div>
      </div>

      {activeTab === 'academic' ? (
        <div className="space-y-10">
          <div className="grid lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Subject-Wise Topic Clarity</h2>
                  <p className="text-xs text-slate-500">Week 12 self-assessed understanding across active subjects</p>
                </div>
                <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                  No Single Rank Score
                </span>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={subjectChartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="subject" stroke="#64748b" fontSize={12} />
                    <YAxis stroke="#64748b" fontSize={12} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '10px', fontSize: '12px', color: '#0f172a' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="clear" name="Clear" fill="#2563eb" radius={[5, 5, 0, 0]} />
                    <Bar dataKey="revision" name="Needs Revision" fill="#d97706" radius={[5, 5, 0, 0]} />
                    <Bar dataKey="difficultOrHelp" name="Difficult / Help" fill="#7c3aed" radius={[5, 5, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 border-b border-slate-200 pb-2">
                <Target className="w-4 h-4 text-blue-600" />
                Personalised Improvement Goals
              </h2>
              <p className="text-xs text-slate-700 bg-white border border-slate-200 rounded-xl p-3">
                {revisionTopicsCount > 0
                  ? `You currently flagged ${revisionTopicsCount} topic(s) for revision or teacher assistance. Breaking them into 15-minute worked examples builds steady confidence.`
                  : 'Every active topic is marked clear! Consider adding a stretch exploration goal below.'}
              </p>

              <form onSubmit={handleAddGoal} className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={goalSubjectId}
                    onChange={(e) => {
                      setGoalSubjectId(e.target.value);
                      setGoalTopicId('custom');
                    }}
                    className="rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs text-slate-800"
                    aria-label="Goal subject"
                  >
                    {store.subjects.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                  <select
                    value={goalTopicId}
                    onChange={(e) => setGoalTopicId(e.target.value)}
                    className="rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs text-slate-800"
                    aria-label="Goal chapter and topic"
                  >
                    <option value="custom">Custom Chapter / Topic</option>
                    {goalSubjectTopics.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.chapterName} — {t.title}
                      </option>
                    ))}
                  </select>
                </div>

                {goalTopicId === 'custom' && (
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={goalCustomChapter}
                      onChange={(e) => setGoalCustomChapter(e.target.value)}
                      placeholder="Chapter (e.g., Ch. 6: Triangles)"
                      className="rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400"
                    />
                    <input
                      type="text"
                      value={goalCustomTopic}
                      onChange={(e) => setGoalCustomTopic(e.target.value)}
                      placeholder="Topic (e.g., Similarity proofs)"
                      className="rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400"
                    />
                  </div>
                )}

                <input
                  type="text"
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                  placeholder="Improvement goal (e.g., Solve 5 worked examples)"
                  className="w-full rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400"
                />
                <div className="flex gap-2">
                  <input
                    type="date"
                    value={goalDate}
                    onChange={(e) => setGoalDate(e.target.value)}
                    className="rounded-xl bg-white border border-slate-200 px-3 py-1.5 text-xs text-slate-700"
                  />
                  <button
                    type="submit"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white transition"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Goal
                  </button>
                </div>
              </form>

              <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                {myGoals.map((g) => {
                  const sub = store.subjects.find((s) => s.id === g.subjectId);
                  return (
                    <div key={g.id} className="bg-white rounded-xl p-3 border border-slate-200 space-y-1.5">
                      {(sub || g.chapterName || g.topicTitle) && (
                        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono text-slate-500">
                          {sub && <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 font-semibold">{sub.code}</span>}
                          {g.chapterName && <span>{g.chapterName}</span>}
                          {g.topicTitle && <span className="text-slate-700 font-semibold">· {g.topicTitle}</span>}
                        </div>
                      )}
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-900">{g.title}</span>
                        <span className="font-mono text-blue-700 font-semibold">{g.progressPct}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        value={g.progressPct}
                        onChange={(e) => setStore(dataService.updateGoalProgress(g.id, Number(e.target.value)))}
                        className="w-full accent-blue-600"
                        aria-label={`Progress for ${g.title}`}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Weekly Learning Clarity Checklists — Open List */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-lg font-bold text-slate-950">Weekly Chapter & Topic Clarity Checklist</h2>
                <p className="text-xs text-slate-500">
                  Update how each topic feels right now. Asking for help notifies your subject teacher privately.
                </p>
              </div>
              <select
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                className="rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs text-slate-700 font-medium"
              >
                <option value="all">All Subjects</option>
                {store.subjects.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div className="divide-y divide-slate-200 bg-white rounded-2xl border border-slate-200 px-5">
              {filteredTopics.map((topic) => {
                const sub = store.subjects.find((s) => s.id === topic.subjectId);
                const resp = myResponses.find((r) => r.topicId === topic.id);
                const currentClarity = resp?.clarity ?? 'clear';

                return (
                  <div key={topic.id} className="py-4 space-y-3">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                          <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-semibold">{sub?.name}</span>
                          <span className="text-slate-500">{topic.chapterName}</span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-900">{topic.title}</h3>
                        <p className="text-xs text-slate-600">{topic.description}</p>
                      </div>

                      <div className="flex flex-wrap gap-2 shrink-0">
                        {CLARITY_OPTIONS.map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => handleClarityChange(topic.id, opt.value)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                              currentClarity === opt.value
                                ? opt.style
                                : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {resp?.assistanceRequested && resp.assistanceQuestion && (
                      <div className="rounded-xl p-3 bg-purple-50 border border-purple-200 text-xs text-purple-900 flex items-start gap-2">
                        <HelpCircle className="w-4 h-4 shrink-0 mt-0.5 text-purple-600" />
                        <div>
                          <span className="font-semibold">Your question to teacher:</span> {resp.assistanceQuestion}
                        </div>
                      </div>
                    )}

                    {resp?.staffObservation && (
                      <div className="rounded-xl p-3 bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                        <div>
                          <span className="font-semibold">Teacher Observation:</span> {resp.staffObservation}
                        </div>
                      </div>
                    )}

                    {helpTopicId === topic.id && (
                      <div className="rounded-xl p-3 bg-purple-50/70 border border-purple-200 space-y-2">
                        <label className="block text-xs font-semibold text-purple-900">
                          What specific part of “{topic.title}” would you like explained?
                        </label>
                        <textarea
                          rows={2}
                          value={helpQuestion}
                          onChange={(e) => setHelpQuestion(e.target.value)}
                          placeholder="e.g., Sign convention when finding focal length in concave lenses..."
                          className="w-full rounded-lg bg-white border border-purple-200 p-2 text-xs text-slate-900"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setHelpTopicId(null)}
                            className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-600"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => submitHelpRequest(topic.id)}
                            className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-xs font-semibold text-white"
                          >
                            Send Private Request
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-5">
            <h2 className="text-lg font-bold text-slate-950 flex items-center gap-2 border-b border-slate-200 pb-2.5">
              <Compass className="w-5 h-5 text-blue-600" />
              Hobbies, Strengths, Sports & Future Dreams
            </h2>

            <form onSubmit={handleAddInterest} className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
              <div className="grid sm:grid-cols-3 gap-2.5">
                <select
                  value={intCategory}
                  onChange={(e) => setIntCategory(e.target.value as InterestCategory)}
                  className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-800"
                >
                  <option value="hobby">Hobby / Interest</option>
                  <option value="extracurricular">Extracurricular</option>
                  <option value="creative">Creative Ability</option>
                  <option value="sports">Sports & Athletics</option>
                  <option value="strength">Area of Strength</option>
                  <option value="career_interest">Career Interest</option>
                  <option value="aspiration">Dream / Aspiration</option>
                </select>
                <input
                  type="text"
                  value={intTitle}
                  onChange={(e) => setIntTitle(e.target.value)}
                  placeholder="Title (e.g., Robotics, Poetry, Cricket)"
                  className="sm:col-span-2 rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={intDesc}
                  onChange={(e) => setIntDesc(e.target.value)}
                  placeholder="Tell your mentors why this excites you..."
                  className="flex-1 rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white shrink-0"
                >
                  Save Interest
                </button>
              </div>
            </form>

            <div className="grid sm:grid-cols-2 gap-4">
              {myInterests.map((item) => (
                <div key={item.id} className="bg-white rounded-xl p-4 border border-slate-200 flex flex-col justify-between gap-2">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-semibold">
                        {item.category.replace('_', ' ')}
                      </span>
                      <button
                        type="button"
                        onClick={() => setStore(dataService.deleteInterest(item.id))}
                        className="text-slate-400 hover:text-rose-600 transition"
                        aria-label={`Remove ${item.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 mt-2">{item.title}</h3>
                    <p className="text-xs text-slate-600 mt-1">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-950 flex items-center gap-2 border-b border-slate-200 pb-2.5">
                <Award className="w-5 h-5 text-amber-600" />
                Achievements & Certifications
              </h2>
              <form onSubmit={handleAddAchievement} className="space-y-2.5 bg-white rounded-2xl p-4 border border-slate-200">
                <select
                  value={achKind}
                  onChange={(e) => setAchKind(e.target.value as StudentAchievement['kind'])}
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-800"
                >
                  <option value="non_academic">Non-Academic Achievement</option>
                  <option value="academic">Academic Achievement</option>
                  <option value="certification">Certification</option>
                  <option value="milestone">Personal Milestone</option>
                </select>
                <input
                  type="text"
                  value={achTitle}
                  onChange={(e) => setAchTitle(e.target.value)}
                  placeholder="Achievement or certification title"
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
                />
                <input
                  type="text"
                  value={achIssuer}
                  onChange={(e) => setAchIssuer(e.target.value)}
                  placeholder="Context / Organisation"
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
                />
                <button
                  type="submit"
                  className="w-full py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white"
                >
                  Record Achievement
                </button>
              </form>

              <div className="space-y-2.5">
                {myAchievements.map((a) => (
                  <div key={a.id} className="bg-white rounded-xl p-3.5 border border-slate-200">
                    <div className="flex items-center justify-between text-[10px] font-mono text-amber-700 font-semibold">
                      <span>{a.kind.replace('_', ' ').toUpperCase()}</span>
                      <span>{a.achievedOn}</span>
                    </div>
                    <div className="text-sm font-bold text-slate-900 mt-1">{a.title}</div>
                    <div className="text-xs text-slate-500">{a.issuerOrContext}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-1.5">
              <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-600" /> Holistic Reminder
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Authorised mentors can view your shared interests and achievements here to suggest projects and
                communication activities tailored to what you genuinely love.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
