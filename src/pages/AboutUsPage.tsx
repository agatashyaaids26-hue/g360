import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  BookOpen,
  Check,
  Compass,
  FileText,
  GraduationCap,
  HeartHandshake,
  Lock,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { BrandMark } from '@/components/common/BrandMark';

const COMPARISON_ROWS = [
  {
    dimension: 'Academic Feedback',
    traditional: 'Summative marks or percentages delivered after exams, when it is too late to revisit concepts.',
    growth360: 'Weekly chapter & topic clarity checklists where students flag confusion early and request private clarification.',
  },
  {
    dimension: 'Student Identity',
    traditional: 'Reduced to class rank or GPA; sports, arts, curiosity, and peer empathy remain invisible.',
    growth360: 'Captures hobbies, creative abilities, certifications, career interests, and long-term aspirations alongside academics.',
  },
  {
    dimension: 'Emotional Support',
    traditional: 'Often ignored until a crisis, or tracked with intrusive scores that risk labelling students.',
    growth360: 'Voluntary daily check-ins with a Skip Today option, non-diagnostic language, and confidential counsellor-only support.',
  },
  {
    dimension: 'Communication Growth',
    traditional: 'Rewards only loud extempore speaking; introverted or anxious learners get left behind.',
    growth360: 'Inclusive activities (Speak for 60s, Pair & Share, Role Play) with written and paired alternatives—zero ranking.',
  },
  {
    dimension: 'Student Privacy',
    traditional: 'Sensitive notes sometimes shared informally across staff rooms without clear boundaries.',
    growth360: 'Row-Level Security, private-by-default e-journals, and counsellor-only clearance for confidential CARE records.',
  },
];

export const AboutUsContent: React.FC<{ insidePortal?: boolean }> = ({ insidePortal = false }) => {
  return (
    <div className={insidePortal ? 'space-y-12' : 'max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14'}>
      {/* Open Editorial Intro */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="border-b border-slate-200 pb-10 space-y-5"
      >
        <div className="text-xs font-mono uppercase tracking-[0.2em] text-blue-600 font-semibold">
          About GROWTH360 · Educational Philosophy
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-slate-950 leading-[1.1] max-w-4xl">
          Built for the parts of a student’s growth that a mark sheet never sees.
        </h1>
        <p className="text-slate-600 text-base sm:text-lg leading-relaxed max-w-3xl">
          In most classrooms of 60–70 learners, a teacher sees test scores at the end of a term—not the quiet moment a
          student gets stuck on Quadratic Equations in week three, the anxiety behind avoiding stage presentations, or
          the weekend hours they spend building soil sensors or sketching stories.
        </p>
        <p className="text-slate-500 text-sm sm:text-base leading-relaxed max-w-3xl">
          GROWTH360 connects <strong className="text-blue-700">LEARN</strong>,{' '}
          <strong className="text-emerald-700">CARE</strong>, and <strong className="text-purple-700">CONNECT</strong>{' '}
          inside two separate, role-scoped portals (Student and Staff) so educators, mentors, and counsellors can
          understand each learner’s trajectory across <strong className="text-slate-800">Past, Present, and Future</strong>{' '}
          without reducing anyone to a single number.
        </p>
      </motion.section>

      {/* Core Problems Addressed — Unboxed Left-Border Strips */}
      <section className="space-y-6">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-bold text-slate-950">Four Real Classroom Gaps We Set Out to Solve</h2>
          <p className="text-sm text-slate-500">
            Why conventional school ERP dashboards fail students and overwhelm educators.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="pl-1 space-y-2">
            <div className="text-xs font-mono text-blue-600 font-semibold">01 · SILENT CONCEPT GAPS</div>
            <h3 className="text-lg font-bold text-slate-900">Struggles surface too late</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Students rarely raise their hand in a 70-student room to admit a chapter feels confusing. By giving every
              learner a private weekly topic checklist, teachers see exactly which concepts (e.g., <em>Lens Formula</em>{' '}
              or <em>Quadratic Discriminant</em>) need a targeted revision session before assessments.
            </p>
          </div>

          <div className="pl-1 space-y-2">
            <div className="text-xs font-mono text-emerald-700 font-semibold">02 · WELL-BEING STIGMA & SURVEILLANCE</div>
            <h3 className="text-lg font-bold text-slate-900">Support without clinical labelling</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Many ed-tech tools either ignore emotional well-being or attempt automated "mental health scoring." GROWTH360
              explicitly forbids diagnoses or mood scores: check-ins are voluntary, can be skipped anytime, and private
              support requests route strictly to cleared counsellors.
            </p>
          </div>

          <div className="pl-1 space-y-2">
            <div className="text-xs font-mono text-purple-700 font-semibold">03 · ONE-SIZE-FITS-ALL COMMUNICATION</div>
            <h3 className="text-lg font-bold text-slate-900">Confidence grows in different formats</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              A student who freezes during a 60-second podium speech may articulate brilliant ideas in a paired dialogue
              or written reflection. GROWTH360 tracks communication milestones across flexible modes without ever
              ranking students on speaking frequency.
            </p>
          </div>

          <div className="pl-1 space-y-2">
            <div className="text-xs font-mono text-amber-700 font-semibold">04 · FRAGMENTED STUDENT CONTEXT</div>
            <h3 className="text-lg font-bold text-slate-900">Disconnected records across years</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Interests, mentoring notes, and academic observations usually reset every academic year. Our Unified
              Profile preserves Past foundations, Present momentum, and Future goals in one permission-aware timeline.
            </p>
          </div>
        </div>
      </section>

      {/* Open Comparison Table */}
      <section className="border-y border-slate-200 py-10 space-y-5 overflow-x-auto">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-950">Marks-Only Evaluation vs. GROWTH360</h2>
          <p className="text-sm text-slate-500 mt-1">
            How day-to-day workflows change for learners and educators.
          </p>
        </div>

        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="border-b border-slate-200 text-xs font-mono uppercase tracking-wider text-slate-500">
              <th className="py-3 pr-4">Dimension</th>
              <th className="py-3 px-4">Conventional Approach</th>
              <th className="py-3 pl-4 text-blue-700">GROWTH360 Ecosystem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-sm">
            {COMPARISON_ROWS.map((row) => (
              <tr key={row.dimension} className="align-top">
                <td className="py-4 pr-4 font-semibold text-slate-900 whitespace-nowrap">{row.dimension}</td>
                <td className="py-4 px-4 text-slate-500">
                  <span className="inline-flex items-start gap-2">
                    <X className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    <span>{row.traditional}</span>
                  </span>
                </td>
                <td className="py-4 pl-4 text-slate-800">
                  <span className="inline-flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{row.growth360}</span>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* How It Helps Students vs Staff */}
      <section className="grid lg:grid-cols-2 gap-10">
        <div className="space-y-4">
          <div className="flex items-center gap-2.5 text-blue-700 font-bold text-base border-b border-blue-200 pb-2.5">
            <GraduationCap className="w-5 h-5" />
            <span>How GROWTH360 Helps Students</span>
          </div>
          <ul className="space-y-3.5 text-sm text-slate-600">
            <li className="flex items-start gap-2.5">
              <BookOpen className="w-4 h-4 text-blue-600 shrink-0 mt-1" />
              <span>
                <strong className="text-slate-900">Ask without embarrassment:</strong> Flag confusing topics privately and
                request worked examples directly from your subject teacher.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <Compass className="w-4 h-4 text-blue-600 shrink-0 mt-1" />
              <span>
                <strong className="text-slate-900">Own your full identity:</strong> Document hobbies, sports, creative work,
                certifications, and career dreams alongside academics.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <HeartHandshake className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
              <span>
                <strong className="text-slate-900">Check in on your terms:</strong> Reflect voluntarily, skip any day
                without penalty, and reach a human counsellor confidentially whenever needed.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-purple-600 shrink-0 mt-1" />
              <span>
                <strong className="text-slate-900">Private-by-default journaling:</strong> Keep your e-journal strictly
                personal, or opt in to share specific entries before a mentoring session.
              </span>
            </li>
          </ul>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2.5 text-purple-700 font-bold text-base border-b border-purple-200 pb-2.5">
            <Users className="w-5 h-5" />
            <span>How GROWTH360 Supports Teachers, Mentors & Counsellors</span>
          </div>
          <ul className="space-y-3.5 text-sm text-slate-600">
            <li className="flex items-start gap-2.5">
              <FileText className="w-4 h-4 text-blue-600 shrink-0 mt-1" />
              <span>
                <strong className="text-slate-900">Actionable classroom heatmaps:</strong> Spot which chapters have the
                highest reported difficulty across 70 students and schedule targeted revision.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <Users className="w-4 h-4 text-purple-600 shrink-0 mt-1" />
              <span>
                <strong className="text-slate-900">Context-rich mentoring:</strong> Prepare for 1-on-1 sessions by seeing a
                student’s interests, shared journal notes, and communication strengths.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
              <span>
                <strong className="text-slate-900">Role-scoped confidentiality:</strong> Counsellors manage{' '}
                <code className="text-xs bg-slate-100 px-1 rounded">NORMAL</code>,{' '}
                <code className="text-xs bg-slate-100 px-1 rounded">ATTENTION</code>, and{' '}
                <code className="text-xs bg-slate-100 px-1 rounded">SUPPORT REQUESTED</code> follow-ups in an
                isolated, audit-logged workspace that general teaching staff cannot read.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-slate-500 shrink-0 mt-1" />
              <span>
                <strong className="text-slate-900">Server-side staff verification:</strong> Staff access requires both
                authenticated credentials and a hashed, revocable server-side access token.
              </span>
            </li>
          </ul>
        </div>
      </section>

      {/* Research & Ethical Charter */}
      <section className="grid md:grid-cols-2 gap-10 border-t border-slate-200 pt-10">
        <div className="space-y-3">
          <h2 className="text-lg font-bold text-slate-950">Attributable Policy & Research Alignment</h2>
          <ul className="space-y-2.5 text-sm text-slate-600 leading-relaxed">
            <li>
              <strong className="text-slate-900">UNESCO (2021), <em>Reimagining Our Futures Together</em>:</strong> Calls for
              pedagogies of cooperation, solidarity, and assessment that supports learning rather than sorting students.
            </li>
            <li>
              <strong className="text-slate-900">OECD <em>Learning Compass 2030</em>:</strong> Emphasises student agency,
              social-emotional foundations, and reflective learning cycles alongside disciplinary knowledge.
            </li>
            <li>
              <strong className="text-slate-900">India NEP 2020 Holistic Progress Card:</strong> Recommends multidimensional
              360-degree progress tracking covering cognitive, affective, and psychomotor growth.
            </li>
          </ul>
          <p className="text-xs text-slate-500 pt-1">
            Demonstration data note: All 70-student classroom charts in the Demo Sandbox use clearly labelled fictional
            seed data for prototyping and evaluation.
          </p>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-bold text-slate-950 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            Ethical & Technical Commitments
          </h2>
          <ul className="space-y-2 text-sm text-slate-700">
            <li>• Never calculate or display a single overall personality, mental-health, or student-worth score.</li>
            <li>• Never send confidential CARE reflections or private journals to external AI APIs.</li>
            <li>• Allow AI-assisted summaries to be toggled off independently at any time.</li>
            <li>• Built strictly on free, open-source infrastructure (React, Vite, Tailwind, Supabase, Cloudflare Pages) so schools face zero licensing barriers.</li>
          </ul>
        </div>
      </section>

      {/* CTA */}
      {!insidePortal && (
        <div className="border-t border-slate-200 pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-bold text-slate-950">Explore the Student or Staff Experience</h3>
            <p className="text-sm text-slate-600 mt-1">
              Enter either portal via Supabase Auth or preview the 70-student Fictional Demonstration Sandbox.
            </p>
          </div>
          <div className="flex gap-3 shrink-0">
            <Link
              to="/auth/student"
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition"
            >
              Student Login
            </Link>
            <Link
              to="/auth/staff"
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition"
            >
              Staff Login
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export const AboutUsPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-slate-900">
      <header className="sticky top-0 z-40 border-b border-stone-200 bg-[#FAF9F6]/90 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/">
            <BrandMark size="sm" />
          </Link>
          <div className="flex items-center gap-5 text-sm font-medium">
            <Link to="/" className="text-slate-600 hover:text-slate-950 transition">Landing</Link>
            <Link to="/auth/student" className="text-blue-600 hover:text-blue-700 transition">Student Login</Link>
            <Link to="/auth/staff" className="text-purple-600 hover:text-purple-700 transition">Staff Login</Link>
          </div>
        </div>
      </header>
      <AboutUsContent />
    </div>
  );
};
