import React, { useEffect, useState } from 'react';
import { Sparkles, ShieldCheck, ToggleLeft, ToggleRight } from 'lucide-react';
import { aiService, isAiFeatureEnabled, setAiFeatureEnabled, type AiInsightResult } from '@/services/aiService';
import type {
  ActivityObservation,
  StudentAchievement,
  StudentGrowthGoal,
  StudentInterest,
  StudentLearningResponse,
  StudentProfile,
  Topic,
} from '@/types/growth360';

interface Props {
  scope: 'learn' | 'connect' | 'profile';
  title: string;
  student?: StudentProfile;
  topics: Topic[];
  learningResponses: StudentLearningResponse[];
  interests: StudentInterest[];
  achievements: StudentAchievement[];
  goals: StudentGrowthGoal[];
  observations: ActivityObservation[];
}

export const AiInsightPanel: React.FC<Props> = ({
  scope,
  title,
  student,
  topics,
  learningResponses,
  interests,
  achievements,
  goals,
  observations,
}) => {
  const [enabled, setEnabled] = useState<boolean>(() => isAiFeatureEnabled());
  const [insight, setInsight] = useState<AiInsightResult | null>(null);
  const [loading, setLoading] = useState(false);

  const runAnalysis = async () => {
    setLoading(true);
    try {
      const res = await aiService.generateDevelopmentInsights({
        scope,
        student,
        topics,
        learningResponses,
        interests,
        achievements,
        goals,
        observations,
      });
      setInsight(res);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void runAnalysis();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, student?.id, learningResponses.length, interests.length, achievements.length]);

  const toggleAi = () => {
    const next = !enabled;
    setAiFeatureEnabled(next);
    setEnabled(next);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 px-5 py-4 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-slate-100 text-blue-600 flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
            <p className="text-xs text-slate-500">
              {insight?.provider === 'gemini-free-tier'
                ? 'Gemini API (Free Tier) · Explainable'
                : insight?.provider === 'disabled'
                  ? 'AI Insights Disabled'
                  : 'Local Explainable Analyzer (Offline / Quota-Safe)'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={toggleAi}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-medium text-slate-700 transition"
          title="AI functionality can be disabled independently"
        >
          {enabled ? <ToggleRight className="w-4 h-4 text-emerald-600" /> : <ToggleLeft className="w-4 h-4 text-slate-400" />}
          <span>{enabled ? 'AI Insights On' : 'AI Insights Off'}</span>
        </button>
      </div>

      {loading ? (
        <p className="text-xs text-slate-500 animate-pulse">Analysing stored development records...</p>
      ) : insight ? (
        <div className="space-y-2">
          <p className="text-sm text-slate-800 leading-relaxed">{insight.summary}</p>
          <ul className="space-y-1">
            {insight.recommendations.map((rec, i) => (
              <li key={i} className="text-xs text-slate-600 flex items-start gap-2">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />
                <span>{rec}</span>
              </li>
            ))}
          </ul>
          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
            <span>Why: {insight.reasoning}</span>
            <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              {insight.privacyNotice}
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
};
