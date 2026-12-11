import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, HeartHandshake, Lock, ShieldAlert, ShieldCheck } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useGrowth360 } from '@/context/Growth360Context';
import { dataService } from '@/services/dataService';
import type { CareWorkflowState, SupportRequest } from '@/types/growth360';

export const StaffCarePage: React.FC = () => {
  const { session, store, setStore, notify } = useGrowth360();
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [schedules, setSchedules] = useState<Record<string, string>>({});
  const [statuses, setStatuses] = useState<Record<string, SupportRequest['status']>>({});

  if (!session?.confidentialClearance) {
    return (
      <div className="bg-white rounded-3xl p-8 sm:p-10 border border-rose-200 max-w-2xl mx-auto my-8 space-y-4 text-center shadow-sm">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
          <Lock className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-bold text-slate-950">Confidential CARE Workspace Restricted</h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Your active staff role (<strong className="uppercase text-slate-900">{session?.role}</strong>) does not carry
          confidential well-being clearance. Per GROWTH360 ethical policy and PostgreSQL RLS, individual mood
          reflections and support requests are accessible only to designated, cleared Counsellors.
        </p>
        <p className="text-xs text-slate-500">
          In the Demo Sandbox header above, switch to the <strong>counsellor</strong> persona (Ananya Sen) to inspect
          this workflow.
        </p>
      </div>
    );
  }

  const studentWorkflowStates = useMemo(() => {
    const map = new Map<string, CareWorkflowState>();
    for (const s of store.students) {
      const reqs = store.supportRequests.filter((r) => r.studentId === s.id && r.status !== 'RESOLVED');
      if (reqs.some((r) => r.workflowState === 'SUPPORT_REQUESTED')) {
        map.set(s.id, 'SUPPORT_REQUESTED');
      } else if (reqs.some((r) => r.workflowState === 'ATTENTION')) {
        map.set(s.id, 'ATTENTION');
      } else {
        map.set(s.id, 'NORMAL');
      }
    }
    return map;
  }, [store.students, store.supportRequests]);

  const counts = {
    NORMAL: Array.from(studentWorkflowStates.values()).filter((v) => v === 'NORMAL').length,
    ATTENTION: Array.from(studentWorkflowStates.values()).filter((v) => v === 'ATTENTION').length,
    SUPPORT_REQUESTED: Array.from(studentWorkflowStates.values()).filter((v) => v === 'SUPPORT_REQUESTED').length,
  };

  const moodDistData = useMemo(() => {
    const shared = store.wellbeingCheckins.filter((c) => !c.skipped && c.shareSummaryWithCounsellor);
    const labels = ['joyful', 'calm', 'neutral', 'tired', 'stressed', 'overwhelmed'] as const;
    return labels.map((l) => ({
      mood: l,
      count: shared.filter((c) => c.moodLabel === l).length,
    }));
  }, [store.wellbeingCheckins]);

  const handleSaveFollowup = async (reqId: string) => {
    const actionNotes = notes[reqId]?.trim();
    if (!actionNotes) {
      notify('Enter a brief non-clinical support action summary.', 'error');
      return;
    }
    const status = statuses[reqId] ?? 'SCHEDULED';
    setStore(
      dataService.addCounsellorFollowup(
        reqId,
        session.staffId ?? 'staff-counsellor-1',
        actionNotes,
        schedules[reqId],
        status,
      ),
    );
    await dataService.logAudit({
      actorUserId: session.userId,
      actorName: session.fullName,
      action: 'COUNSELLOR_FOLLOWUP_RECORDED',
      resourceType: 'support_requests',
      resourceId: reqId,
      metadata: { status },
    });
    setNotes((p) => ({ ...p, [reqId]: '' }));
    notify('Confidential follow-up recorded and audit-logged.', 'success');
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-6 space-y-1.5">
        <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-700 font-semibold">
          <HeartHandshake className="w-4 h-4" /> Confidential CARE Support · Cleared Counsellor View
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
          Student Support Requests & Follow-Up Care
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl">
          Support students respectfully without clinical diagnosis or permanent labels. All actions in this workspace
          are recorded in the immutable audit log.
        </p>
      </div>

      <div className="grid sm:grid-cols-3 gap-6 border-b border-slate-200 pb-7">
        <div className="pl-2">
          <div className="text-xs font-mono text-slate-500 font-semibold">NORMAL</div>
          <div className="text-3xl font-extrabold text-slate-950 mt-1">{counts.NORMAL}</div>
          <p className="text-xs text-slate-500 mt-1">No current support request</p>
        </div>
        <div className="pl-2">
          <div className="text-xs font-mono text-amber-700 font-semibold">ATTENTION</div>
          <div className="text-3xl font-extrabold text-slate-950 mt-1">{counts.ATTENTION}</div>
          <p className="text-xs text-slate-600 mt-1">Repeated challenging self-reports · Offer gentle check-in</p>
        </div>
        <div className="pl-2">
          <div className="text-xs font-mono text-emerald-700 font-semibold">SUPPORT REQUESTED</div>
          <div className="text-3xl font-extrabold text-slate-950 mt-1">{counts.SUPPORT_REQUESTED}</div>
          <p className="text-xs text-slate-600 mt-1">Student explicitly asked for human support</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 border-b border-slate-200 pb-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Active & Historical Support Requests
          </h2>
          <div className="space-y-4">
            {store.supportRequests.map((req) => {
              const student = store.students.find((s) => s.id === req.studentId);
              const followups = store.counsellorFollowups.filter((f) => f.supportRequestId === req.id);
              return (
                <div key={req.id} className="bg-white rounded-2xl p-5 border border-slate-200 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                          req.workflowState === 'SUPPORT_REQUESTED'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border border-amber-200'
                        }`}
                      >
                        {req.workflowState}
                      </span>
                      {req.isUrgent && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-semibold">
                          <ShieldAlert className="w-3 h-3" /> Prompt Response Requested
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-mono text-slate-500">{req.status}</span>
                  </div>

                  <div>
                    <Link
                      to={`/staff/students/${req.studentId}`}
                      className="text-sm font-bold text-emerald-700 hover:underline"
                    >
                      {student?.fullName ?? req.studentId} ({student?.rollNumber})
                    </Link>
                    <div className="text-sm font-semibold text-slate-900 mt-0.5">{req.topic}</div>
                    <p className="text-xs text-slate-600 mt-1">{req.studentMessage}</p>
                  </div>

                  {followups.length > 0 && (
                    <div className="space-y-1.5 pt-2 border-t border-slate-200">
                      {followups.map((f) => (
                        <div key={f.id} className="rounded-lg p-2.5 bg-slate-50 border border-slate-200 text-xs text-slate-700">
                          {f.scheduledFor && (
                            <div className="text-[11px] text-emerald-700 font-mono flex items-center gap-1 mb-0.5 font-semibold">
                              <CalendarClock className="w-3 h-3" /> Scheduled: {new Date(f.scheduledFor).toLocaleString()}
                            </div>
                          )}
                          {f.actionNotes}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-200 space-y-2">
                    <div className="grid sm:grid-cols-2 gap-2">
                      <input
                        type="datetime-local"
                        value={schedules[req.id] ?? ''}
                        onChange={(e) => setSchedules((p) => ({ ...p, [req.id]: e.target.value }))}
                        className="rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-1.5 text-xs text-slate-700"
                      />
                      <select
                        value={statuses[req.id] ?? req.status}
                        onChange={(e) => setStatuses((p) => ({ ...p, [req.id]: e.target.value as SupportRequest['status'] }))}
                        className="rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-1.5 text-xs text-slate-700"
                      >
                        <option value="OPEN">OPEN</option>
                        <option value="SCHEDULED">SCHEDULED</option>
                        <option value="IN_FOLLOWUP">IN FOLLOWUP</option>
                        <option value="RESOLVED">RESOLVED</option>
                      </select>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={notes[req.id] ?? ''}
                        onChange={(e) => setNotes((p) => ({ ...p, [req.id]: e.target.value }))}
                        placeholder="Record non-clinical support action..."
                        className="flex-1 rounded-lg bg-slate-50 border border-slate-200 px-3 py-1.5 text-xs text-slate-900"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveFollowup(req.id)}
                        className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-xs font-semibold text-white"
                      >
                        Save Action
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200 space-y-4 self-start">
          <div>
            <h2 className="text-base font-bold text-slate-900">Permitted Cohort Mood Snapshot</h2>
            <p className="text-xs text-slate-500">
              Aggregated solely from consented check-ins (Fictional Demo Data · Non-Diagnostic)
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={moodDistData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="mood" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', fontSize: '12px', color: '#0f172a' }} />
                <Bar dataKey="count" name="Check-ins" fill="#059669" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
