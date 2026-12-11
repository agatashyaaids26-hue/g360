import React, { useState } from 'react';
import { Bot, Send, ShieldCheck, Sparkles, ToggleLeft, ToggleRight } from 'lucide-react';
import { useGrowth360 } from '@/context/Growth360Context';
import { aiService, isAiFeatureEnabled, setAiFeatureEnabled } from '@/services/aiService';

interface ChatTurn {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  note?: string;
}

export const PersonalAiAgentPage: React.FC = () => {
  const { session, store } = useGrowth360();
  const isStaff = session?.role !== 'student';

  const [enabled, setEnabled] = useState<boolean>(() => isAiFeatureEnabled());
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatTurn[]>([
    {
      id: 'welcome',
      sender: 'agent',
      text: isStaff
        ? `Hello ${session?.fullName ?? 'Educator'}. Ask me about classroom topic difficulty across your 70 students, clarification requests, or mentoring queues.`
        : `Hi ${session?.fullName?.split(' ')[0] ?? 'there'}! Ask me about which topics to revise this week, your active growth goals, mentoring sessions, or support tickets.`,
      note: 'Grounded in your stored GROWTH360 records · Confidential CARE & private journals excluded.',
    },
  ]);

  const starterPrompts = isStaff
    ? [
        'Which topic has the highest learning difficulty?',
        'How many clarification requests are open?',
        'Suggest an inclusive communication activity for CONNECT',
      ]
    : [
        'Which topics should I revise this week?',
        'How are my growth goals and interests connected?',
        'When is my next mentoring session?',
        'What is the status of my support tickets?',
      ];

  const toggleAi = () => {
    const next = !enabled;
    setAiFeatureEnabled(next);
    setEnabled(next);
  };

  const askQuery = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const userTurn: ChatTurn = { id: `u-${Date.now()}`, sender: 'user', text: trimmed };
    setMessages((prev) => [...prev, userTurn]);
    setInput('');
    setLoading(true);

    try {
      const res = await aiService.answerUserQuery({
        query: trimmed,
        session,
        store,
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          sender: 'agent',
          text: res.reply,
          note: res.note,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void askQuery(input);
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="border-b border-stone-200 pb-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-blue-600 font-semibold">
            <Bot className="w-4 h-4" /> Personal AI Agent
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
            Ask Queries About Your GROWTH360 Journey
          </h1>
          <p className="text-sm text-slate-600">
            Answers are grounded in your actual stored records. Confidential CARE reflections and private e-journals are
            never read or sent externally.
          </p>
        </div>

        <button
          type="button"
          onClick={toggleAi}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-stone-200 text-xs font-semibold text-slate-700 transition"
        >
          {enabled ? <ToggleRight className="w-4 h-4 text-emerald-600" /> : <ToggleLeft className="w-4 h-4 text-slate-400" />}
          <span>{enabled ? 'AI Agent On' : 'AI Agent Off'}</span>
        </button>
      </div>

      {/* Suggested Starter Prompts */}
      <div className="flex flex-wrap gap-2">
        {starterPrompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => void askQuery(prompt)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white hover:bg-slate-100 border border-stone-200 text-xs font-medium text-slate-700 transition"
          >
            <Sparkles className="w-3 h-3 text-blue-600" />
            <span>{prompt}</span>
          </button>
        ))}
      </div>

      {/* Chat Workspace */}
      <div className="bg-white rounded-2xl border border-stone-200 flex flex-col h-[28rem]">
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-50 border border-slate-200 text-slate-800'
                }`}
              >
                {m.text}
              </div>
              {m.note && (
                <span className="mt-1 text-[11px] text-slate-500 inline-flex items-center gap-1 px-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-600" />
                  {m.note}
                </span>
              )}
            </div>
          ))}
          {loading && (
            <div className="text-xs text-slate-500 animate-pulse px-1">Checking stored records...</div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="p-4 border-t border-slate-100 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              isStaff
                ? 'Ask about classroom difficulty, clarification flags, or mentoring...'
                : 'Ask about revision topics, goals, mentoring, or tickets...'
            }
            className="flex-1 rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold transition"
          >
            <Send className="w-4 h-4" />
            <span>Ask</span>
          </button>
        </form>
      </div>
    </div>
  );
};
