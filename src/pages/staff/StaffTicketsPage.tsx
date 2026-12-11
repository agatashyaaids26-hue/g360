import React, { useMemo, useState } from 'react';
import { LifeBuoy, Lock, Send } from 'lucide-react';
import { useGrowth360 } from '@/context/Growth360Context';
import { accessControl } from '@/services/accessControl';
import { dataService } from '@/services/dataService';
import type { TicketPriority, TicketStatus } from '@/types/growth360';

const STATUSES: TicketStatus[] = ['OPEN', 'IN PROGRESS', 'WAITING FOR RESPONSE', 'RESOLVED', 'CLOSED'];

export const StaffTicketsPage: React.FC = () => {
  const { session, store, setStore, notify } = useGrowth360();
  const [statusFilter, setStatusFilter] = useState<'ALL' | TicketStatus>('ALL');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [resolutionDrafts, setResolutionDrafts] = useState<Record<string, string>>({});

  const visibleTickets = useMemo(() => {
    return store.tickets.filter((t) => {
      if (!accessControl.canViewTicket(session, t)) return false;
      if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
      return true;
    });
  }, [store.tickets, session, statusFilter]);

  const handleReply = (ticketId: string) => {
    const msg = replyDrafts[ticketId]?.trim();
    if (!msg) return;
    setStore(
      dataService.updateTicket(ticketId, {
        reply: {
          authorName: session?.fullName ?? 'Staff',
          authorRole: session?.role ?? 'teacher',
          message: msg,
        },
      }),
    );
    setReplyDrafts((p) => ({ ...p, [ticketId]: '' }));
    notify('Response sent to student.', 'success');
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-700 font-semibold">
            <LifeBuoy className="w-4 h-4" /> Staff Ticket Queue
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
            Support Tickets & Resolutions
          </h1>
          <p className="text-xs text-slate-600">
            Confidential safeguarding tickets are visible exclusively to cleared Counsellors.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'ALL' | TicketStatus)}
          className="rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs text-slate-900 font-medium"
        >
          <option value="ALL">All Statuses</option>
          {STATUSES.map((st) => (
            <option key={st} value={st}>{st}</option>
          ))}
        </select>
      </div>

      <div className="space-y-4">
        {visibleTickets.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
            No tickets matching this filter for your role permissions.
          </div>
        ) : (
          visibleTickets.map((t) => {
            const stu = store.students.find((s) => s.id === t.studentId);
            return (
              <div key={t.id} className="bg-white rounded-2xl p-5 border border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-amber-700">{t.ticketCode}</span>
                    <span className="text-xs font-semibold text-slate-900">
                      {stu?.fullName ?? t.studentId} ({stu?.rollNumber})
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-[10px] text-slate-700 font-medium">{t.category}</span>
                    {t.isConfidentialSafeguarding && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px]">
                        <Lock className="w-3 h-3" /> Confidential
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={t.priority}
                      onChange={(e) => {
                        setStore(dataService.updateTicket(t.id, { priority: e.target.value as TicketPriority }));
                        notify('Priority updated.', 'info');
                      }}
                      className="rounded-lg bg-slate-50 border border-slate-200 px-2 py-1 text-[11px] text-slate-700"
                    >
                      <option value="low">low</option>
                      <option value="medium">medium</option>
                      <option value="high">high</option>
                      <option value="urgent">urgent</option>
                    </select>
                    <select
                      value={t.status}
                      onChange={(e) => {
                        setStore(
                          dataService.updateTicket(t.id, {
                            status: e.target.value as TicketStatus,
                            resolutionNotes: resolutionDrafts[t.id],
                          }),
                        );
                        notify(`Ticket moved to ${e.target.value}.`, 'success');
                      }}
                      className="rounded-lg bg-amber-50 border border-amber-200 px-2 py-1 text-[11px] text-amber-900 font-semibold"
                    >
                      {STATUSES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <h2 className="text-sm font-bold text-slate-900">{t.subject}</h2>
                  <p className="text-xs text-slate-600 mt-1">{t.description}</p>
                </div>

                {t.responses.length > 0 && (
                  <div className="space-y-1.5 pt-2 border-t border-slate-200">
                    {t.responses.map((r) => (
                      <div key={r.id} className="rounded-lg p-2.5 bg-slate-50 border border-slate-200 text-xs">
                        <span className="font-semibold text-slate-900">{r.authorName}:</span>{' '}
                        <span className="text-slate-700">{r.message}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-2 pt-2 border-t border-slate-200">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={replyDrafts[t.id] ?? ''}
                      onChange={(e) => setReplyDrafts((p) => ({ ...p, [t.id]: e.target.value }))}
                      placeholder="Reply to student..."
                      className="flex-1 rounded-lg bg-slate-50 border border-slate-200 px-3 py-1.5 text-xs text-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() => handleReply(t.id)}
                      className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold inline-flex items-center gap-1"
                    >
                      <Send className="w-3 h-3" /> Send
                    </button>
                  </div>

                  <input
                    type="text"
                    value={resolutionDrafts[t.id] ?? t.resolutionNotes ?? ''}
                    onChange={(e) => setResolutionDrafts((p) => ({ ...p, [t.id]: e.target.value }))}
                    onBlur={() => {
                      const val = resolutionDrafts[t.id];
                      if (val !== undefined) setStore(dataService.updateTicket(t.id, { resolutionNotes: val }));
                    }}
                    placeholder="Internal resolution notes..."
                    className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-1.5 text-xs text-slate-900"
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
