import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ShieldCheck, User } from 'lucide-react';
import { useGrowth360 } from '@/context/Growth360Context';
import { authService } from '@/services/authService';
import { dataService } from '@/services/dataService';

export const StudentProfilePage: React.FC = () => {
  const { session, store, setStore, setSession, notify } = useGrowth360();
  const student =
    store.students.find((s) => s.id === session?.studentId || s.userId === session?.userId) ?? store.students[0];

  const [fullName, setFullName] = useState(student.fullName);
  const [email, setEmail] = useState(student.email);
  const [gradeSection, setGradeSection] = useState(student.gradeSection);
  const [rollNumber, setRollNumber] = useState(student.rollNumber);
  const [careConsent, setCareConsent] = useState(student.careConsentMentorSummary);
  const [aiEnabled, setAiEnabled] = useState(student.aiInsightsEnabled);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) {
      notify('Full name and email are required.', 'error');
      return;
    }
    const nextStore = dataService.updateStudentProfile(student.id, {
      fullName,
      email,
      gradeSection,
      rollNumber,
      careConsentMentorSummary: careConsent,
      aiInsightsEnabled: aiEnabled,
    });
    setStore(nextStore);

    if (session) {
      const updatedSession = { ...session, fullName: fullName.trim(), email: email.trim() };
      authService.saveSession(updatedSession);
      setSession(updatedSession);
    }
    notify('Your student profile has been updated.', 'success');
  };

  return (
    <div className="max-w-3xl space-y-7">
      <div className="border-b border-stone-200 pb-5 space-y-1.5">
        <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-blue-600 font-semibold">
          <User className="w-4 h-4" /> Student Profile & Privacy Settings
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
          Modify Your Profile
        </h1>
        <p className="text-sm text-slate-600">
          Update your personal details and control what summary information is shared with your mentor.
        </p>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-2xl p-6 border border-stone-200 space-y-5">
        <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
          <div className="w-14 h-14 rounded-2xl bg-slate-900 flex items-center justify-center text-lg font-bold text-white">
            {student.avatarInitials}
          </div>
          <div>
            <div className="text-xs font-mono text-slate-500">{student.studentUid}</div>
            <div className="text-base font-bold text-slate-900">{fullName || student.fullName}</div>
          </div>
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
            <label className="block text-xs font-medium text-slate-700 mb-1">Student Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Class / Section</label>
            <input
              type="text"
              value={gradeSection}
              onChange={(e) => setGradeSection(e.target.value)}
              className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Roll Number</label>
            <input
              type="text"
              value={rollNumber}
              onChange={(e) => setRollNumber(e.target.value)}
              className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-sm text-slate-900"
            />
          </div>
        </div>

        <div className="space-y-3 pt-2 border-t border-slate-100">
          <div className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" /> Privacy & Preferences
          </div>
          <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={careConsent}
              onChange={(e) => setCareConsent(e.target.checked)}
              className="mt-0.5 accent-emerald-600"
            />
            <span>
              Allow my assigned mentor to see a non-confidential CARE check-in count summary (detailed reflections
              always remain strictly private to me and my cleared counsellor).
            </span>
          </label>
          <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={aiEnabled}
              onChange={(e) => setAiEnabled(e.target.checked)}
              className="mt-0.5 accent-blue-600"
            />
            <span>Enable explainable learning & mentoring insights (excludes CARE and private journals).</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <Link to="/student/learn" className="text-xs font-semibold text-blue-600 hover:underline">
            Manage hobbies, strengths & aspirations in LEARN →
          </Link>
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
