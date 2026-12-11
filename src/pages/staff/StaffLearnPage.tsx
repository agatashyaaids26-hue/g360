import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, BookOpen, CheckCircle2, Plus, Sparkles } from 'lucide-react';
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

export const StaffLearnPage: React.FC = () => {
  const { store, setStore, notify } = useGrowth360();

  const [subjectId, setSubjectId] = useState(store.subjects[0]?.id ?? 'sub-math');
  const [chapterName, setChapterName] = useState('');
  const [topicTitle, setTopicTitle] = useState('');
  const [topicDesc, setTopicDesc] = useState('');
  const [obsDrafts, setObsDrafts] = useState<Record<string, string>>({});

  const topicStats = useMemo(() => {
    return store.topics.map((t) => {
      const resps = store.learningResponses.filter((r) => r.topicId === t.id);
      const clear = resps.filter((r) => r.clarity === 'clear').length;
      const revision = resps.filter((r) => r.clarity === 'needs_revision').length;
      const difficult = resps.filter((r) => r.clarity === 'difficult').length;
      const helpRequested = resps.filter((r) => r.clarity === 'help_requested').length;
      const sub = store.subjects.find((s) => s.id === t.subjectId);
      return {
        id: t.id,
        shortName: t.title.split(' ').slice(0, 2).join(' '),
        fullName: t.title,
        subjectName: sub?.name ?? '',
        clear,
        revision,
        difficult,
        helpRequested,
        attentionTotal: difficult + helpRequested,
      };
    });
  }, [store.topics, store.learningResponses, store.subjects]);

  const topDifficultyTopic = useMemo(() => {
    return [...topicStats].sort((a, b) => b.attentionTotal - a.attentionTotal)[0];
  }, [topicStats]);

  const helpQueue = useMemo(() => {
    return store.learningResponses
      .filter((r) => r.assistanceRequested)
      .map((r) => ({
        resp: r,
        student: store.students.find((s) => s.id === r.studentId),
        topic: store.topics.find((t) => t.id === r.topicId),
      }))
      .slice(0, 15);
  }, [store.learningResponses, store.students, store.topics]);

  const handleCreateTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chapterName.trim() || !topicTitle.trim()) {
      notify('Enter chapter name and topic title.', 'error');
      return;
    }
    setStore(dataService.createTopic(subjectId, chapterName, topicTitle, topicDesc));
    setChapterName('');
    setTopicTitle('');
    setTopicDesc('');
    notify('New topic added to weekly clarity checklist.', 'success');
  };

  const saveObservation = (responseId: string) => {
    const text = obsDrafts[responseId]?.trim();
    if (!text) return;
    setStore(dataService.addStaffLearningObservation(responseId, text));
    setObsDrafts((prev) => ({ ...prev, [responseId]: '' }));
    notify('Constructive observation saved for student.', 'success');
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-6 space-y-1.5">
        <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-blue-600 font-semibold">
          <BookOpen className="w-4 h-4" /> Staff LEARN Management · Non-Ranking Classroom Insights
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
          Classroom Concept Clarity & Revision Guidance
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl">
          Spot misunderstood topics across the 70-student classroom, add weekly checklist topics, and respond to
          individual clarification requests—never used as a marks-ranking system.
        </p>
      </div>

      {topDifficultyTopic && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="text-xs font-mono uppercase tracking-wider text-blue-700 font-semibold">
              Contextual Revision Recommendation (From Stored Responses)
            </div>
            <p className="text-sm sm:text-base font-semibold text-slate-900">
              “{topDifficultyTopic.fullName}” ({topDifficultyTopic.subjectName}) has the highest reported learning
              difficulty ({topDifficultyTopic.difficult} marked difficult, {topDifficultyTopic.helpRequested} requested
              help). Consider conducting a targeted revision session.
            </p>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 space-y-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">Topic-Wise Difficulty Distribution (70 Students)</h2>
            <p className="text-xs text-slate-500">Week 12 responses across active subjects</p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topicStats} margin={{ top: 10, right: 10, left: -16, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="shortName" stroke="#64748b" fontSize={11} angle={-15} textAnchor="end" height={50} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', fontSize: '12px', color: '#0f172a' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="clear" name="Clear" stackId="a" fill="#2563eb" />
                <Bar dataKey="revision" name="Needs Revision" stackId="a" fill="#d97706" />
                <Bar dataKey="difficult" name="Difficult" stackId="a" fill="#e11d48" />
                <Bar dataKey="helpRequested" name="Help Requested" stackId="a" fill="#7c3aed" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Plus className="w-4 h-4 text-blue-600" /> Add Topic to Weekly Checklist
          </h2>
          <form onSubmit={handleCreateTopic} className="space-y-3">
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
            >
              {store.subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
              ))}
            </select>
            <input
              type="text"
              value={chapterName}
              onChange={(e) => setChapterName(e.target.value)}
              placeholder="Chapter name (e.g., Ch. 6: Triangles)"
              className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
            />
            <input
              type="text"
              value={topicTitle}
              onChange={(e) => setTopicTitle(e.target.value)}
              placeholder="Topic title"
              className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
            />
            <textarea
              rows={2}
              value={topicDesc}
              onChange={(e) => setTopicDesc(e.target.value)}
              placeholder="Brief learning outcome description..."
              className="w-full rounded-xl bg-slate-50 border border-slate-200 p-2.5 text-xs text-slate-900"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white transition"
            >
              Publish Topic to Student Checklist
            </button>
          </form>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-base font-bold text-slate-900 border-b border-slate-200 pb-2">Classroom Concept Heatmap</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {topicStats.map((t) => {
            const total = t.clear + t.revision + t.difficult + t.helpRequested || 1;
            const clarityRatio = Math.round((t.clear / total) * 100);
            return (
              <div
                key={t.id}
                className={`rounded-xl p-3.5 border ${
                  clarityRatio < 45
                    ? 'bg-rose-50 border-rose-200'
                    : clarityRatio < 70
                      ? 'bg-amber-50 border-amber-200'
                      : 'bg-blue-50 border-blue-200'
                }`}
              >
                <div className="text-[10px] font-mono text-slate-600">{t.subjectName}</div>
                <div className="text-xs font-bold text-slate-900 mt-0.5 line-clamp-2">{t.fullName}</div>
                <div className="mt-2 flex items-center justify-between text-[11px] font-mono">
                  <span className="text-slate-800 font-semibold">{clarityRatio}% clear</span>
                  <span className="text-amber-800">{t.attentionTotal} flagged</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 border-b border-slate-200 pb-2">
          <AlertCircle className="w-4 h-4 text-purple-600" />
          Students Requesting Individual Clarification (Showing {helpQueue.length})
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          {helpQueue.map(({ resp, student, topic }) => {
            if (!student || !topic) return null;
            return (
              <div key={resp.id} className="bg-white rounded-xl p-4 border border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <Link to={`/staff/students/${student.id}`} className="text-sm font-bold text-blue-700 hover:underline">
                    {student.fullName} ({student.rollNumber})
                  </Link>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-50 border border-purple-200 text-purple-800">
                    {topic.title}
                  </span>
                </div>
                <p className="text-xs text-slate-600">{resp.assistanceQuestion}</p>
                {resp.staffObservation ? (
                  <div className="text-xs text-emerald-700 font-medium flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Recorded: {resp.staffObservation}
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={obsDrafts[resp.id] ?? ''}
                      onChange={(e) => setObsDrafts((p) => ({ ...p, [resp.id]: e.target.value }))}
                      placeholder="Add supportive guidance note..."
                      className="flex-1 rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() => saveObservation(resp.id)}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white"
                    >
                      Save
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
