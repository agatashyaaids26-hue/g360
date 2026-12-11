import React, { useMemo, useState } from 'react';
import { LifeBuoy, Lock, Paperclip, Send, ShieldAlert } from 'lucide-react';
import { useGrowth360 } from '@/context/Growth360Context';
import { dataService } from '@/services/dataService';
import type { TicketCategory, TicketPriority } from '@/types/growth360';

const CATEGORIES: TicketCategory[] = [
  'Website Problem',
  'Technical Bug',
  'Login & Authentication',
  'Mentor Concern',
  'Platform Complaint',
  'General Query',
  'Confidential Safeguarding',
];

export const StudentTicketsPage: React.FC = () => {
  const { session, store, setStore, notify } = useGrowth360();
  const student =
    store.students.find((s) => s.id === session?.studentId || s.userId === session?.userId) ?? store.students[0];

  const [category, setCategory] = useState<TicketCategory>('Website Problem');
  const [priority, setPriority] = useState<TicketPriority>('medium');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [attachmentName, setAttachmentName] = useState<string | undefined>(undefined);
  const [replyText, setReplyText] = useState<Record<string, string>>({});

  const myTickets = useMemo(
    () => store.tickets.filter((t) => t.studentId === student.id),
    [store.tickets, student.id],
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) {
      notify('Please enter both a subject and a detailed description.', 'error');
      return;
    }
    const next = dataService.createTicket({
      studentId: student.id,
      category,
      priority,
      subject,
      description,
      attachmentName,
    });
    setStore(next);
    setSubject('');
    setDescription('');
    setAttachmentName(undefined);
    notify('Support ticket created with a unique tracking ID.', 'success');
  };

  const handleReply = (ticketId: string) => {
    const msg = replyText[ticketId]?.trim();
    if (!msg) return;
    setStore(
      dataService.updateTicket(ticketId, {
        reply: { authorName: student.fullName, authorRole: 'student', message: msg },
      }),
    );
    setReplyText((prev) => ({ ...prev, [ticketId]: '' }));
    notify('Reply added to ticket.', 'success');
  };

  const isSafeguardingSelected = category === 'Confidential Safeguarding' || category === 'Mentor Concern';

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-6 space-y-1.5">
        <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-700 font-semibold">
          <LifeBuoy className="w-4 h-4" /> Tickets & Complaints · Transparent Support
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
          Raise a Ticket or Confidential Concern
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl">
          Report technical issues, login difficulties, platform feedback, or confidential mentoring/safeguarding concerns.
          Sensitive safeguarding reports are isolated strictly to authorised counsellors.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs space-y-4">
          <h2 className="text-base font-bold text-slate-900">Create Support Ticket</h2>
          <form onSubmit={handleCreate} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as TicketCategory)}
                className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {isSafeguardingSelected && (
              <div className="rounded-xl p-3 bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                <span>
                  Confidential Workflow Active: This ticket will bypass general teaching staff and route directly to the
                  cleared Counsellor & Safeguarding Officer.
                </span>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TicketPriority)}
                className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Subject</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Brief summary of the issue"
                className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Include steps, page name, or details..."
                className="w-full rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-900"
              />
            </div>

            <div>
              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 cursor-pointer hover:bg-slate-100">
                <Paperclip className="w-3.5 h-3.5" />
                <span>{attachmentName ? `Attached: ${attachmentName}` : 'Attach screenshot or file (optional)'}</span>
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => setAttachmentName(e.target.files?.[0]?.name)}
                />
              </label>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition"
            >
              Submit Ticket
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-200 pb-2">
            Your Ticket History ({myTickets.length})
          </h2>
          {myTickets.length === 0 ? (
            <p className="text-xs text-slate-500 py-8 text-center">You have not raised any tickets yet.</p>
          ) : (
            <div className="space-y-4">
              {myTickets.map((t) => (
                <div key={t.id} className="bg-white rounded-2xl p-5 border border-slate-200 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-amber-700">{t.ticketCode}</span>
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-[10px] text-slate-700 font-medium">{t.category}</span>
                      {t.isConfidentialSafeguarding && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px]">
                          <Lock className="w-3 h-3" /> Confidential Workflow
                        </span>
                      )}
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold ${
                        t.status === 'RESOLVED' || t.status === 'CLOSED'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : t.status === 'IN PROGRESS'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}
                    >
                      {t.status}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{t.subject}</h3>
                    <p className="text-xs text-slate-600 mt-1">{t.description}</p>
                    {t.attachmentName && (
                      <div className="mt-1.5 text-[11px] text-slate-500 inline-flex items-center gap-1">
                        <Paperclip className="w-3 h-3" /> {t.attachmentName}
                      </div>
                    )}
                  </div>

                  {t.responses.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-slate-200">
                      {t.responses.map((r) => (
                        <div key={r.id} className="rounded-xl p-2.5 bg-slate-50 border border-slate-200 text-xs">
                          <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1">
                            <span className="font-semibold text-slate-900">
                              {r.authorName} ({r.authorRole})
                            </span>
                            <span>{new Date(r.createdAt).toLocaleString()}</span>
                          </div>
                          <p className="text-slate-700">{r.message}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {t.status !== 'CLOSED' && (
                    <div className="flex gap-2 pt-1">
                      <input
                        type="text"
                        value={replyText[t.id] ?? ''}
                        onChange={(e) => setReplyText((prev) => ({ ...prev, [t.id]: e.target.value }))}
                        placeholder="Add a follow-up note..."
                        className="flex-1 rounded-xl bg-slate-50 border border-slate-200 px-3 py-1.5 text-xs text-slate-900"
                      />
                      <button
                        type="button"
                        onClick={() => handleReply(t.id)}
                        className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white inline-flex items-center gap-1"
                      >
                        <Send className="w-3 h-3" /> Reply
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
