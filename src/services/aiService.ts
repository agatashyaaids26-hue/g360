import { getSupabaseClient, isSupabaseConfigured } from './supabaseClient';
import type {
  ActivityObservation,
  AuthSession,
  Growth360StoreState,
  StudentAchievement,
  StudentGrowthGoal,
  StudentInterest,
  StudentLearningResponse,
  StudentProfile,
  Topic,
} from '@/types/growth360';

export interface AiInsightResult {
  provider: 'gemini-free-tier' | 'deterministic-explainable' | 'disabled';
  summary: string;
  recommendations: string[];
  reasoning: string;
  privacyNotice: string;
}

const AI_OPT_OUT_KEY = 'growth360_ai_disabled';

export function isAiFeatureEnabled(): boolean {
  const envFlag = import.meta.env.VITE_ENABLE_AI_INSIGHTS !== 'false';
  const localDisabled = typeof window !== 'undefined' && window.localStorage.getItem(AI_OPT_OUT_KEY) === 'true';
  return envFlag && !localDisabled;
}

export function setAiFeatureEnabled(enabled: boolean): void {
  if (typeof window !== 'undefined') {
    if (enabled) {
      window.localStorage.removeItem(AI_OPT_OUT_KEY);
    } else {
      window.localStorage.setItem(AI_OPT_OUT_KEY, 'true');
    }
  }
}

export const aiService = {
  /**
   * Generates explainable recommendations strictly from stored LEARN & CONNECT records.
   * Confidential CARE well-being text and private journal entries are NEVER transmitted to external AI APIs.
   */
  async generateDevelopmentInsights(params: {
    scope: 'learn' | 'connect' | 'profile';
    student?: StudentProfile;
    topics: Topic[];
    learningResponses: StudentLearningResponse[];
    interests: StudentInterest[];
    achievements: StudentAchievement[];
    goals: StudentGrowthGoal[];
    observations: ActivityObservation[];
  }): Promise<AiInsightResult> {
    if (!isAiFeatureEnabled()) {
      return {
        provider: 'disabled',
        summary: 'AI assistance is currently turned off by user preference.',
        recommendations: [
          'Deterministic classroom and personal checklists remain fully active.',
          'You can re-enable explainable AI insights at any time using the toggle.',
        ],
        reasoning: 'Respecting independent AI opt-out configuration.',
        privacyNotice: 'No data was sent externally.',
      };
    }

    const topicMap = new Map(params.topics.map((t) => [t.id, t]));
    const revisionTopics = params.learningResponses
      .filter((r) => r.clarity === 'difficult' || r.clarity === 'help_requested' || r.clarity === 'needs_revision')
      .map((r) => {
        const t = topicMap.get(r.topicId);
        return t ? `${t.title} (${r.clarity.replace('_', ' ')})` : r.topicId;
      });

    // Try Supabase Edge Function (Gemini free-tier) if configured
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (supabase) {
        try {
          const { data, error } = await supabase.functions.invoke('ai-insights', {
            body: {
              scope: params.scope,
              topicsNeedingRevision: revisionTopics.slice(0, 8),
              interests: params.interests.map((i) => `${i.category}: ${i.title}`).slice(0, 6),
              achievementsCount: params.achievements.length,
              communicationStrengths: params.observations.flatMap((o) => o.strengthsNoted).slice(0, 6),
              goals: params.goals.map((g) => `${g.pillar}: ${g.title} (${g.progressPct}%)`).slice(0, 5),
            },
          });
          if (!error && data?.provider === 'gemini-free-tier' && data?.summary) {
            return {
              provider: 'gemini-free-tier',
              summary: data.summary,
              recommendations: Array.isArray(data.recommendations) ? data.recommendations : [],
              reasoning: data.reasoning ?? 'Synthesised from stored LEARN & CONNECT records.',
              privacyNotice: 'Confidential CARE & private journal entries were excluded from external AI calls.',
            };
          }
        } catch {
          // Graceful fallback to local deterministic explainable analyzer
        }
      }
    }

    // Deterministic, zero-hallucination, explainable fallback (works offline & when quota exhausted)
    return buildDeterministicInsight(params, revisionTopics);
  },

  async answerUserQuery(params: {
    query: string;
    session: AuthSession | null;
    store: Growth360StoreState;
  }): Promise<{ reply: string; provider: 'gemini-free-tier' | 'local-explainable' | 'disabled'; note: string }> {
    if (!isAiFeatureEnabled()) {
      return {
        provider: 'disabled',
        reply: 'Personal AI Agent is currently turned off. Toggle AI Insights back on above whenever you want to ask queries.',
        note: 'Respecting independent AI opt-out.',
      };
    }

    const q = params.query.trim().toLowerCase();
    const isStaff = params.session?.role !== 'student';

    // Build strictly non-confidential context
    const student = !isStaff
      ? params.store.students.find((s) => s.id === params.session?.studentId || s.userId === params.session?.userId) ??
        params.store.students[0]
      : undefined;

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseClient();
      if (supabase) {
        try {
          const contextPayload = isStaff
            ? {
                scope: 'staff_query',
                query: params.query,
                studentCount: params.store.students.length,
                helpRequestsCount: params.store.learningResponses.filter((r) => r.assistanceRequested).length,
                pendingMentoringCount: params.store.mentoringSessions.filter((m) => m.status === 'requested').length,
              }
            : {
                scope: 'student_query',
                query: params.query,
                interests: params.store.interests
                  .filter((i) => i.studentId === student?.id)
                  .map((i) => i.title),
                goals: params.store.growthGoals
                  .filter((g) => g.studentId === student?.id)
                  .map((g) => `${g.title} (${g.progressPct}%)`),
              };
          const { data, error } = await supabase.functions.invoke('ai-insights', { body: contextPayload });
          if (!error && data?.provider === 'gemini-free-tier' && data?.summary) {
            return {
              provider: 'gemini-free-tier',
              reply: data.summary,
              note: 'Gemini Free Tier · Confidential CARE & private journals excluded.',
            };
          }
        } catch {
          // fall back to local grounded responder
        }
      }
    }

    // Local grounded responder over actual stored records
    if (!isStaff && student) {
      const myResps = params.store.learningResponses.filter((r) => r.studentId === student.id);
      const flagged = myResps
        .filter((r) => r.clarity !== 'clear')
        .map((r) => params.store.topics.find((t) => t.id === r.topicId)?.title)
        .filter(Boolean);
      const myGoals = params.store.growthGoals.filter((g) => g.studentId === student.id);
      const myInterests = params.store.interests.filter((i) => i.studentId === student.id);
      const mySessions = params.store.mentoringSessions.filter((m) => m.studentId === student.id && m.status !== 'completed');
      const myTickets = params.store.tickets.filter((t) => t.studentId === student.id);

      if (q.includes('revise') || q.includes('topic') || q.includes('study') || q.includes('learn') || q.includes('difficult')) {
        return {
          provider: 'local-explainable',
          reply:
            flagged.length > 0
              ? `Based on your Week 12 LEARN checklist, you flagged ${flagged.length} topic(s): ${flagged.join(', ')}. Start with a 15-minute worked example on ${flagged[0]} and use "Ask Teacher" in LEARN if any step still feels unclear.`
              : 'All topics in your current LEARN checklist are marked clear! You could explore a stretch goal connected to your interests.',
          note: 'Grounded in your stored LEARN responses.',
        };
      }
      if (q.includes('goal') || q.includes('interest') || q.includes('hobby') || q.includes('career')) {
        return {
          provider: 'local-explainable',
          reply: `Your profile highlights interests in ${myInterests.map((i) => i.title).join(', ') || 'none recorded yet'}. You currently have ${myGoals.length} active growth goal(s)${
            myGoals[0] ? `, led by "${myGoals[0].title}" (${myGoals[0].progressPct}% complete)` : ''
          }.`,
          note: 'Grounded in your LEARN interests & goals.',
        };
      }
      if (q.includes('mentor') || q.includes('session') || q.includes('connect') || q.includes('journal')) {
        return {
          provider: 'local-explainable',
          reply: mySessions[0]
            ? `Your next mentoring session is "${mySessions[0].title}" (${mySessions[0].status}) scheduled for ${new Date(
                mySessions[0].scheduledAt,
              ).toLocaleString()}. Your e-journal entries stay strictly private unless you toggle sharing on.`
            : 'You have no upcoming mentoring sessions scheduled. You can request one anytime from the CONNECT tab.',
          note: 'Grounded in your CONNECT schedule.',
        };
      }
      if (q.includes('ticket') || q.includes('complaint') || q.includes('bug') || q.includes('help')) {
        return {
          provider: 'local-explainable',
          reply:
            myTickets.length > 0
              ? `You have ${myTickets.length} ticket(s). Latest: ${myTickets[0].ticketCode} — "${myTickets[0].subject}" (Status: ${myTickets[0].status}).`
              : 'You have no open tickets. You can raise one anytime from Tickets / Complaints in the left sidebar.',
          note: 'Grounded in your ticket records.',
        };
      }
      if (q.includes('care') || q.includes('mood') || q.includes('stress') || q.includes('well')) {
        return {
          provider: 'local-explainable',
          reply:
            'Your CARE space is completely voluntary—you can log a reflection or skip any day. For confidential human support, use the Private Support Request form in CARE or contact Ananya Sen directly. (This AI assistant never diagnoses or reads private CARE notes.)',
          note: 'Privacy guardrail active.',
        };
      }

      return {
        provider: 'local-explainable',
        reply: `Hi ${student.fullName.split(' ')[0]}! You currently have ${flagged.length} topic(s) flagged for revision, ${myGoals.length} active goal(s), and ${mySessions.length} upcoming mentoring session(s). Ask me about your revision topics, goals, mentoring schedule, or support tickets.`,
        note: 'Local Explainable Assistant · Private CARE & journals excluded.',
      };
    }

    // Staff grounded responder
    const topicDifficulty = params.store.topics
      .map((t) => ({
        title: t.title,
        count: params.store.learningResponses.filter(
          (r) => r.topicId === t.id && (r.clarity === 'difficult' || r.clarity === 'help_requested'),
        ).length,
      }))
      .sort((a, b) => b.count - a.count);

    const helpCount = params.store.learningResponses.filter((r) => r.assistanceRequested).length;
    const pendingMentoring = params.store.mentoringSessions.filter((m) => m.status === 'requested').length;

    if (q.includes('difficult') || q.includes('topic') || q.includes('revision') || q.includes('learn')) {
      const top = topicDifficulty[0];
      return {
        provider: 'local-explainable',
        reply: top
          ? `Across your ${params.store.students.length} students, "${top.title}" has the highest reported difficulty (${top.count} students marked difficult or requested help), followed by "${topicDifficulty[1]?.title ?? 'N/A'}". Consider a targeted revision session.`
          : 'No topic difficulty records found.',
        note: 'Grounded in classroom LEARN responses.',
      };
    }
    if (q.includes('clarif') || q.includes('help') || q.includes('question')) {
      return {
        provider: 'local-explainable',
        reply: `There are currently ${helpCount} individual clarification request(s) across your cohorts. Open LEARN → Clarification Queue to record supportive observations.`,
        note: 'Grounded in stored clarification flags.',
      };
    }
    if (q.includes('mentor') || q.includes('activity') || q.includes('connect')) {
      return {
        provider: 'local-explainable',
        reply: `You have ${pendingMentoring} pending mentoring request(s) in CONNECT. For upcoming activities, pairing "Pair and Share" with a "Written Reflection" alternative ensures shy learners participate comfortably without ranking.`,
        note: 'Grounded in CONNECT mentoring records.',
      };
    }

    return {
      provider: 'local-explainable',
      reply: `Cohort summary (${params.store.students.length} students): "${topicDifficulty[0]?.title}" is the top revision priority (${topicDifficulty[0]?.count} flags), ${helpCount} clarification request(s) are open, and ${pendingMentoring} mentoring request(s) await confirmation. Ask me about topic difficulty, clarification queues, or mentoring.`,
      note: 'Local Explainable Assistant · Confidential CARE data excluded.',
    };
  },
};

function buildDeterministicInsight(
  params: {
    scope: 'learn' | 'connect' | 'profile';
    student?: StudentProfile;
    interests: StudentInterest[];
    achievements: StudentAchievement[];
    goals: StudentGrowthGoal[];
    observations: ActivityObservation[];
  },
  revisionTopics: string[],
): AiInsightResult {
  const name = params.student?.fullName.split(' ')[0] ?? 'This cohort';
  const topInterest = params.interests[0]?.title ?? 'interdisciplinary curiosity';
  const topStrength = params.observations.flatMap((o) => o.strengthsNoted)[0] ?? 'thoughtful reflection';

  if (params.scope === 'learn') {
    const recs =
      revisionTopics.length > 0
        ? [
            `Prioritise guided examples for: ${revisionTopics.slice(0, 2).join(', ')}.`,
            `Connect abstract practice to ${topInterest} to strengthen intrinsic motivation.`,
            'Schedule a 15-minute concept check-in rather than passive re-reading.',
          ]
        : [
            'All current weekly topics are marked clear—great moment for an extension mini-project.',
            `Link upcoming challenges to ${topInterest}.`,
          ];
    return {
      provider: 'deterministic-explainable',
      summary: `${name} has ${revisionTopics.length} topic(s) flagged for revision or support across active checklists, paired with recorded interest in ${topInterest}.`,
      recommendations: recs,
      reasoning: `Derived directly from ${params.scope.toUpperCase()} clarity responses (${revisionTopics.length} flagged) and ${params.interests.length} recorded personal interest entries.`,
      privacyNotice: 'Generated locally without external API transmission; zero diagnostic or ranking scores used.',
    };
  }

  if (params.scope === 'connect') {
    return {
      provider: 'deterministic-explainable',
      summary: `Observed communication strengths highlight "${topStrength}", with steady engagement across flexible participation modes.`,
      recommendations: [
        `Invite ${name} to lead a Pair & Share or written reflection connecting ${topInterest} with this week's theme.`,
        'Continue offering both spoken and written entry points to nurture confidence at a comfortable pace.',
        'Capture one peer-listening milestone during the next mentoring session.',
      ],
      reasoning: `Based on ${params.observations.length} stored activity observation(s) and ${params.goals.filter((g) => g.pillar === 'CONNECT').length} active CONNECT goals.`,
      privacyNotice: 'Generated locally; private e-journal entries remain strictly untouched.',
    };
  }

  return {
    provider: 'deterministic-explainable',
    summary: `${name}'s unified trajectory connects ${params.achievements.length} recorded milestone(s)/achievement(s), strength in "${topStrength}", and ${revisionTopics.length} active learning revision focus area(s).`,
    recommendations: [
      revisionTopics[0] ? `Academic next step: revisit ${revisionTopics[0]} with a visual worked example.` : 'Academic next step: explore a self-chosen stretch topic.',
      `Mentoring focus: bridge ${topInterest} with upcoming Term 2 communication goals.`,
      'Maintain balanced pacing across active LEARN and CONNECT goals.',
    ],
    reasoning: `Explainable synthesis of ${params.achievements.length} achievements, ${params.goals.length} goals, and ${params.observations.length} mentoring observations.`,
    privacyNotice: 'Confidential CARE reflections and unshared journal entries are excluded from automated summaries.',
  };
}
