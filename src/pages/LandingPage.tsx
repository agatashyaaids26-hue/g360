import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  GraduationCap,
  HeartHandshake,
  Layers,
  Lock,
  MessageSquareHeart,
  ShieldCheck,
  Users,
} from 'lucide-react';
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
import { BrandMark } from '@/components/common/BrandMark';

const DEMO_TOPIC_CLARITY_SAMPLE = [
  { topic: 'Quadratics', clear: 31, revision: 18, helpRequested: 21 },
  { topic: 'Optics & Lenses', clear: 38, revision: 16, helpRequested: 16 },
  { topic: 'Recursion', clear: 42, revision: 19, helpRequested: 9 },
  { topic: 'Civic Budgeting', clear: 56, revision: 11, helpRequested: 3 },
];

export const LandingPage: React.FC = () => {
  const storyRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: storyRef,
    offset: ['start end', 'end start'],
  });
  const orbY = useTransform(scrollYProgress, [0, 1], [-20, 40]);
  const lineScale = useTransform(scrollYProgress, [0.05, 0.75], [0, 1]);

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-slate-900 overflow-x-hidden">
      {/* Subtle Clean Architectural Grid */}
      <div className="fixed inset-0 pointer-events-none z-0 bg-grid-pattern opacity-35" />

      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#FAF9F6]/90 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" aria-label="GROWTH360 Home">
            <BrandMark size="sm" />
          </Link>
          <nav className="flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#story" className="hidden sm:inline hover:text-slate-950 transition">
              Why GROWTH360
            </a>
            <a href="#pillars" className="hidden sm:inline hover:text-slate-950 transition">
              Three Pillars
            </a>
            <Link to="/about" className="hover:text-slate-950 transition">
              About Us
            </Link>
            <Link
              to="/auth/student"
              className="px-4 py-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition text-xs font-semibold"
            >
              Sign In
            </Link>
          </nav>
        </div>
      </header>

      {/* HERO & DUAL LOGIN GATEWAY */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 lg:pt-24 lg:pb-28">
        <div className="grid lg:grid-cols-12 gap-14 items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 space-y-7"
          >
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.16em] text-slate-500">
              <span className="w-2 h-2 rounded-full bg-blue-600" />
              <span>Beyond Marks · Beyond Classrooms · Beyond Expectations</span>
            </div>

            <div className="space-y-4">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-950 leading-[1.06]">
                Understand every learner.{' '}
                <span className="text-blue-600">Nurture the whole human.</span>
              </h1>
              <p className="text-lg sm:text-xl text-slate-600 max-w-2xl leading-relaxed">
                GROWTH360 unifies <strong className="text-slate-900 font-semibold">LEARN</strong>,{' '}
                <strong className="text-slate-900 font-semibold">CARE</strong>, and{' '}
                <strong className="text-slate-900 font-semibold">CONNECT</strong> into one privacy-first educational
                ecosystem where no difficulty goes unnoticed and no student feels unheard.
              </p>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400 font-semibold">
                Understand · Care · Connect · Nurture
              </p>
            </div>

            {/* EXACTLY TWO PRIMARY LOGIN OPTIONS */}
            <div className="grid sm:grid-cols-2 gap-4 pt-2 max-w-2xl">
              <Link
                to="/auth/student"
                className="group rounded-2xl p-5 bg-white border border-slate-200 hover:border-blue-600 transition-all shadow-xs hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 group-hover:bg-blue-50 text-slate-800 group-hover:text-blue-600 flex items-center justify-center transition-colors">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                </div>
                <div className="mt-4">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-blue-600 font-semibold">
                    Learner Gateway
                  </div>
                  <div className="text-lg font-bold text-slate-950 mt-0.5">STUDENT LOGIN</div>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                    Access weekly learning checklists, voluntary well-being check-ins, and your private mentor journal.
                  </p>
                </div>
              </Link>

              <Link
                to="/auth/staff"
                className="group rounded-2xl p-5 bg-white border border-slate-200 hover:border-slate-900 transition-all shadow-xs hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 group-hover:bg-slate-900 text-slate-800 group-hover:text-white flex items-center justify-center transition-colors">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-slate-900 group-hover:translate-x-1 transition-all" />
                </div>
                <div className="mt-4">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-purple-700 font-semibold">
                    Educator & Support Gateway
                  </div>
                  <div className="text-lg font-bold text-slate-950 mt-0.5">STAFF LOGIN</div>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                    Token-verified portal for teachers, mentors, and counsellors with role-gated student profiles.
                  </p>
                </div>
              </Link>
            </div>
          </motion.div>

          {/* Clean Unboxed Ecosystem Preview */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="lg:col-span-5 divide-y divide-slate-200 border-y border-slate-200"
          >
            <div className="py-3 flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-500">
                Unified Student Profile · Preview
              </span>
              <span className="text-[11px] font-mono text-slate-500">No Single Score</span>
            </div>

            <div className="py-4 space-y-1">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-900">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-600" />
                  <BookOpen className="w-3.5 h-3.5 text-blue-600" /> LEARN · Clarity & Strengths
                </span>
                <span className="font-mono text-[11px] text-slate-400">Week 12</span>
              </div>
              <p className="text-sm text-slate-600 pl-4">
                Strong visual intuition in Optics · Flagged Quadratic Discriminant for guided revision
              </p>
            </div>

            <div className="py-4 space-y-1">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-900">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-600" />
                  <HeartHandshake className="w-3.5 h-3.5 text-emerald-600" /> CARE · Confidential & Voluntary
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-400">
                  <Lock className="w-3 h-3" /> RLS Protected
                </span>
              </div>
              <p className="text-sm text-slate-600 pl-4">
                Voluntary daily check-in · Non-diagnostic human support pathway always open
              </p>
            </div>

            <div className="py-4 space-y-1">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-900">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-purple-600" />
                  <MessageSquareHeart className="w-3.5 h-3.5 text-purple-600" /> CONNECT · Voice & Mentorship
                </span>
                <span className="font-mono text-[11px] text-slate-400">Past · Present · Future</span>
              </div>
              <p className="text-sm text-slate-600 pl-4">
                Thrives in Pair & Share and written reflections · Mentor session scheduled
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SCROLL-DRIVEN STORYTELLING BAND */}
      <section id="story" ref={storyRef} className="relative z-10 py-20 bg-[#F3F2EE] border-y border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-5 space-y-5"
            >
              <span className="text-xs font-mono uppercase tracking-widest text-blue-600 font-semibold">
                01 · Beyond Exam Marks
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-950 leading-tight">
                A report card tells you a number. Never the story behind it.
              </h2>
              <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                International frameworks—including UNESCO’s <em>Reimagining Our Futures Together</em>, OECD’s Learning
                Compass 2030, and India’s NEP 2020 Holistic Progress Card—emphasise that summative marks alone miss
                conceptual bottlenecks, emotional load, creativity, and communication confidence.
              </p>
              <div className="space-y-2.5 pt-2">
                {[
                  'Identifies exact topics needing revision before exams arrive',
                  'Surfaces hidden talents in arts, sports, robotics, and peer mediation',
                  'Respects student privacy with voluntary, non-diagnostic care check-ins',
                ].map((point) => (
                  <div key={point} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-slate-900 shrink-0" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div style={{ y: orbY }} className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Classroom Topic Clarity vs. Help Requests
                  </h3>
                  <p className="text-xs text-slate-500">
                    How teachers spot misunderstood concepts early without ranking students
                  </p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-[11px] font-mono text-slate-600">
                  Fictional Demo Data (70-Student Cohort)
                </span>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={DEMO_TOPIC_CLARITY_SAMPLE} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="topic" stroke="#64748b" fontSize={12} />
                    <YAxis stroke="#64748b" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        borderColor: '#e2e8f0',
                        borderRadius: '10px',
                        color: '#0f172a',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="clear" name="Concept Clear" fill="#2563eb" radius={[5, 5, 0, 0]} />
                    <Bar dataKey="revision" name="Needs Revision" fill="#7c3aed" radius={[5, 5, 0, 0]} />
                    <Bar dataKey="helpRequested" name="Requested Support" fill="#059669" radius={[5, 5, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          </div>

          <div className="relative py-1">
            <div className="h-px w-full bg-slate-200" />
            <motion.div
              style={{ scaleX: lineScale, transformOrigin: 'left' }}
              className="h-0.5 w-full bg-slate-900 -mt-px"
            />
          </div>
        </div>
      </section>

      {/* THREE INTERCONNECTED PILLARS */}
      <section id="pillars" className="relative z-10 py-20 bg-[#FAF9F6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="max-w-3xl space-y-3">
            <span className="text-xs font-mono uppercase tracking-widest text-slate-500 font-semibold">
              02 · The Connected Ecosystem
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-950">
              Three Pillars. One Complete Student Journey.
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              Meaningful colour identity guides every workflow across both Student and Staff portals.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-10 border-t border-slate-200 pt-10">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                <span className="text-xs font-mono uppercase tracking-wider text-blue-600 font-semibold">Pillar 01</span>
              </div>
              <h3 className="text-2xl font-bold text-slate-950 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-600" /> LEARN
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Topic-wise clarity checklists, revision flags, personal strengths, hobbies, certifications, and future aspirations—never reducing a learner to one test score.
              </p>
              <ul className="pt-2 space-y-2 text-xs text-slate-700 font-medium">
                <li className="flex items-center gap-2"><Layers className="w-3.5 h-3.5 text-blue-600" /> Weekly Concept Checklists</li>
                <li className="flex items-center gap-2"><Compass className="w-3.5 h-3.5 text-blue-600" /> Talents, Sports & Aspirations</li>
              </ul>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                <span className="text-xs font-mono uppercase tracking-wider text-emerald-700 font-semibold">Pillar 02</span>
              </div>
              <h3 className="text-2xl font-bold text-slate-950 flex items-center gap-2">
                <HeartHandshake className="w-5 h-5 text-emerald-600" /> CARE
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Voluntary, judgement-free well-being check-ins with a Skip Today option, uplifting reflections, and a confidential human-support request pathway.
              </p>
              <ul className="pt-2 space-y-2 text-xs text-slate-700 font-medium">
                <li className="flex items-center gap-2"><Lock className="w-3.5 h-3.5 text-emerald-600" /> Zero Clinical Diagnoses or Labels</li>
                <li className="flex items-center gap-2"><ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Counsellor-Only Confidential Access</li>
              </ul>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-600" />
                <span className="text-xs font-mono uppercase tracking-wider text-purple-700 font-semibold">Pillar 03</span>
              </div>
              <h3 className="text-2xl font-bold text-slate-950 flex items-center gap-2">
                <Users className="w-5 h-5 text-purple-600" /> CONNECT
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Mentor scheduling, structured communication activities with written and paired alternatives, and a private-by-default e-journal.
              </p>
              <ul className="pt-2 space-y-2 text-xs text-slate-700 font-medium">
                <li className="flex items-center gap-2"><MessageSquareHeart className="w-3.5 h-3.5 text-purple-600" /> Mentorship & Direct Messaging</li>
                <li className="flex items-center gap-2"><Lock className="w-3.5 h-3.5 text-purple-600" /> Opt-In Shared Journal Entries</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-xl">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-500">
                Unified Student Development Timeline
              </span>
              <h3 className="text-2xl font-bold text-slate-950">Past · Present · Future</h3>
              <p className="text-sm text-slate-600">
                Every classroom milestone, voluntary reflection, and mentor observation connects into an evolving longitudinal story—never a single static score.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/auth/student"
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition"
              >
                Student Portal
              </Link>
              <Link
                to="/auth/staff"
                className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition"
              >
                Staff Portal
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="relative z-10 border-t border-stone-200 py-10 bg-[#F3F2EE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <BrandMark size="sm" showTagline />
          <div className="flex items-center gap-6 font-medium">
            <Link to="/about" className="hover:text-slate-900 transition">About Us</Link>
            <Link to="/auth/student" className="hover:text-slate-900 transition">Student Login</Link>
            <Link to="/auth/staff" className="hover:text-slate-900 transition">Staff Login</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
