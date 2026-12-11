import React, { useState } from 'react';
import { CheckCircle2, ShieldCheck, User } from 'lucide-react';
import { useGrowth360 } from '@/context/Growth360Context';
import { authService } from '@/services/authService';
import { dataService } from '@/services/dataService';

export const StaffProfilePage: React.FC = () => {
  const { session, store, setStore, setSession, notify } = useGrowth360();
  const member =
    store.staff.find((m) => m.id === session?.staffId || m.userId === session?.userId) ?? store.staff[0];

  const [fullName, setFullName] = useState(member.fullName);
  const [email, setEmail] = useState(member.email);
  const [department, setDepartment] = useState(member.department);
  const [specialisation, setSpecialisation] = useState(member.specialisation ?? '');
  const [officeHours, setOfficeHours] = useState(member.officeHours);
  const [bio, setBio] = useState(member.bio);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) {
      notify('Full name and institutional email are required.', 'error');
      return;
    }
    const nextStore = dataService.updateStaffProfile(member.id, {
      fullName,
      email,
      department,
      specialisation,
      officeHours,
      bio,
    });
    setStore(nextStore);

    if (session) {
      const updatedSession = { ...session, fullName: fullName.trim(), email: email.trim() };
      authService.saveSession(updatedSession);
      setSession(updatedSession);
    }
    notify('Your staff profile has been updated.', 'success');
  };

  return (
    <div className="max-w-3xl space-y-7">
      <div className="border-b border-stone-200 pb-5 space-y-1.5">
        <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-purple-700 font-semibold">
          <User className="w-4 h-4" /> Staff Profile & Office Hours
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
          Modify Your Educator / Support Profile
        </h1>
        <p className="text-sm text-slate-600">
          Students see your department, office hours, and bio when scheduling mentoring or support sessions.
        </p>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-2xl p-6 border border-stone-200 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="text-xs font-mono text-slate-500">{member.staffUid} · Role: {member.role.toUpperCase()}</div>
            <div className="text-base font-bold text-slate-900 mt-0.5">{fullName || member.fullName}</div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-medium text-slate-700">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            {member.confidentialClearance ? 'Confidential CARE Cleared' : 'Standard Academic / Mentor'}
          </span>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Institutional Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Department</label>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Specialisation (Optional)</label>
            <input
              type="text"
              value={specialisation}
              onChange={(e) => setSpecialisation(e.target.value)}
              className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-sm text-slate-900"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Office Hours</label>
          <input
            type="text"
            value={officeHours}
            onChange={(e) => setOfficeHours(e.target.value)}
            className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-sm text-slate-900"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Bio</label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full rounded-xl bg-slate-50 border border-slate-200 p-3 text-sm text-slate-900"
          />
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition"
          >
            <CheckCircle2 className="w-4 h-4" /> Save Profile Changes
          </button>
        </div>
      </form>
    </div>
  );
};
