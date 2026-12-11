-- ============================================================================
-- GROWTH360 — Complete PostgreSQL Schema & Row-Level Security (Supabase)
-- ============================================================================
-- Beyond Marks. Beyond Classrooms. Beyond Expectations.
-- Integrates LEARN, CARE, CONNECT, Tickets, Staff Verification & Audit Logs.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- ENUMS
-- ----------------------------------------------------------------------------
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('student', 'teacher', 'mentor', 'counsellor', 'admin');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE clarity_level AS ENUM ('clear', 'needs_revision', 'difficult', 'help_requested');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE care_workflow_state AS ENUM ('NORMAL', 'ATTENTION', 'SUPPORT_REQUESTED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE ticket_status AS ENUM ('OPEN', 'IN PROGRESS', 'WAITING FOR RESPONSE', 'RESOLVED', 'CLOSED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE ticket_priority AS ENUM ('low', 'medium', 'high', 'urgent');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE development_stage AS ENUM ('PAST', 'PRESENT', 'FUTURE');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ----------------------------------------------------------------------------
-- 1. CORE IDENTITY & STAFF VERIFICATION TABLES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'student',
  avatar_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
  student_uid TEXT NOT NULL UNIQUE, -- Internal immutable unique identifier e.g. G360-STU-0001
  roll_number TEXT NOT NULL,
  grade_section TEXT NOT NULL,
  cohort_year INT NOT NULL DEFAULT 2026,
  care_consent_mentor_summary BOOLEAN NOT NULL DEFAULT FALSE,
  ai_insights_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.teachers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
  staff_uid TEXT NOT NULL UNIQUE,
  department TEXT NOT NULL,
  is_mentor BOOLEAN NOT NULL DEFAULT TRUE,
  bio TEXT,
  office_hours TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.counsellors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
  staff_uid TEXT NOT NULL UNIQUE,
  specialisation TEXT NOT NULL,
  confidential_clearance BOOLEAN NOT NULL DEFAULT TRUE,
  office_hours TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Server-side hashed staff access tokens (NEVER stored in plaintext, NEVER sent to frontend)
CREATE TABLE IF NOT EXISTS public.staff_access_credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  staff_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE, -- SHA-256 hex digest of token + salt
  token_salt TEXT NOT NULL,
  granted_role user_role NOT NULL CHECK (granted_role IN ('teacher', 'mentor', 'counsellor', 'admin')),
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  last_used_at TIMESTAMPTZ,
  use_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 2. CLASSROOMS & ASSIGNMENTS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.classrooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  grade_section TEXT NOT NULL,
  academic_year TEXT NOT NULL DEFAULT '2026-27',
  lead_teacher_id UUID REFERENCES public.teachers(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.classroom_students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  classroom_id UUID NOT NULL REFERENCES public.classrooms(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  assigned_mentor_id UUID REFERENCES public.teachers(id) ON DELETE SET NULL,
  assigned_counsellor_id UUID REFERENCES public.counsellors(id) ON DELETE SET NULL,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (classroom_id, student_id)
);

-- ----------------------------------------------------------------------------
-- 3. LEARN MODULE TABLES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  classroom_id UUID REFERENCES public.classrooms(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  teacher_id UUID REFERENCES public.teachers(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.weekly_checklists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  classroom_id UUID NOT NULL REFERENCES public.classrooms(id) ON DELETE CASCADE,
  subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  week_label TEXT NOT NULL,
  week_start DATE NOT NULL,
  created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  checklist_id UUID REFERENCES public.weekly_checklists(id) ON DELETE CASCADE,
  subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  chapter_name TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.student_learning_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  topic_id UUID NOT NULL REFERENCES public.topics(id) ON DELETE CASCADE,
  clarity clarity_level NOT NULL DEFAULT 'clear',
  confidence_note TEXT,
  assistance_requested BOOLEAN NOT NULL DEFAULT FALSE,
  assistance_question TEXT,
  staff_observation TEXT,
  responded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (student_id, topic_id)
);

CREATE TABLE IF NOT EXISTS public.student_interests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  category TEXT NOT NULL CHECK (category IN ('hobby', 'extracurricular', 'creative', 'sports', 'strength', 'career_interest', 'aspiration')),
  title TEXT NOT NULL,
  description TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.student_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('academic', 'non_academic', 'certification', 'milestone')),
  title TEXT NOT NULL,
  issuer_or_context TEXT,
  achieved_on DATE NOT NULL DEFAULT CURRENT_DATE,
  stage development_stage NOT NULL DEFAULT 'PRESENT',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.student_growth_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  pillar TEXT NOT NULL CHECK (pillar IN ('LEARN', 'CARE', 'CONNECT')),
  title TEXT NOT NULL,
  target_date DATE,
  progress_pct INT NOT NULL DEFAULT 0 CHECK (progress_pct BETWEEN 0 AND 100),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'paused')),
  created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 4. CARE MODULE TABLES (STRICTLY CONFIDENTIAL & NON-DIAGNOSTIC)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.wellbeing_checkins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  checkin_date DATE NOT NULL DEFAULT CURRENT_DATE,
  skipped BOOLEAN NOT NULL DEFAULT FALSE,
  mood_label TEXT CHECK (mood_label IN ('joyful', 'calm', 'neutral', 'tired', 'stressed', 'overwhelmed')),
  energy_level INT CHECK (energy_level BETWEEN 1 AND 5),
  reflection_text TEXT,
  share_summary_with_counsellor BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (student_id, checkin_date)
);

CREATE TABLE IF NOT EXISTS public.support_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  assigned_counsellor_id UUID REFERENCES public.counsellors(id) ON DELETE SET NULL,
  workflow_state care_workflow_state NOT NULL DEFAULT 'SUPPORT_REQUESTED',
  topic TEXT NOT NULL,
  student_message TEXT NOT NULL,
  preferred_channel TEXT NOT NULL DEFAULT 'private_chat',
  is_urgent BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'SCHEDULED', 'IN_FOLLOWUP', 'RESOLVED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.counsellor_followups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  support_request_id UUID NOT NULL REFERENCES public.support_requests(id) ON DELETE CASCADE,
  counsellor_id UUID NOT NULL REFERENCES public.counsellors(id) ON DELETE CASCADE,
  scheduled_for TIMESTAMPTZ,
  action_notes TEXT NOT NULL, -- Non-clinical support action summary
  follow_up_completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 5. CONNECT MODULE TABLES (MENTORING, ACTIVITIES & PRIVATE JOURNAL)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.communication_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  classroom_id UUID NOT NULL REFERENCES public.classrooms(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  format_type TEXT NOT NULL CHECK (format_type IN ('Speak for 60 Seconds', 'Pair and Share', 'Idea Exchange', 'Group Discussions', 'Real-World Role Play', 'Written Reflection', 'Small-Group Dialogue')),
  alternative_formats TEXT[] NOT NULL DEFAULT ARRAY['Written Reflection', 'Paired Discussion'],
  description TEXT NOT NULL,
  week_label TEXT NOT NULL,
  created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.student_activity_observations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  activity_id UUID NOT NULL REFERENCES public.communication_activities(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  observer_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  participation_mode TEXT NOT NULL DEFAULT 'verbal',
  strengths_noted TEXT[] NOT NULL DEFAULT '{}',
  constructive_observation TEXT NOT NULL,
  milestone_unlocked TEXT,
  observed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.mentoring_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  mentor_id UUID NOT NULL REFERENCES public.teachers(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  agenda TEXT,
  scheduled_at TIMESTAMPTZ NOT NULL,
  duration_minutes INT NOT NULL DEFAULT 25,
  status TEXT NOT NULL DEFAULT 'requested' CHECK (status IN ('requested', 'confirmed', 'completed', 'cancelled')),
  session_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  recipient_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  student_id UUID REFERENCES public.students(id) ON DELETE CASCADE,
  subject TEXT,
  body TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Private by default! Only explicitly shared entries become visible to assigned mentor.
CREATE TABLE IF NOT EXISTS public.journal_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  entry_date DATE NOT NULL DEFAULT CURRENT_DATE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  mood_tag TEXT,
  is_shared_with_mentor BOOLEAN NOT NULL DEFAULT FALSE,
  shared_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 6. TICKETS, NOTIFICATIONS, TIMELINE & AUDIT LOGS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_code TEXT NOT NULL UNIQUE,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  assigned_staff_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  category TEXT NOT NULL CHECK (category IN ('Website Problem', 'Technical Bug', 'Login & Authentication', 'Mentor Concern', 'Platform Complaint', 'General Query', 'Confidential Safeguarding')),
  is_confidential_safeguarding BOOLEAN NOT NULL DEFAULT FALSE,
  priority ticket_priority NOT NULL DEFAULT 'medium',
  status ticket_status NOT NULL DEFAULT 'OPEN',
  subject TEXT NOT NULL,
  description TEXT NOT NULL,
  attachment_url TEXT,
  resolution_notes TEXT,
  responses JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  pillar TEXT NOT NULL DEFAULT 'SYSTEM' CHECK (pillar IN ('LEARN', 'CARE', 'CONNECT', 'TICKET', 'SYSTEM')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  link_path TEXT,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.progress_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  pillar TEXT NOT NULL CHECK (pillar IN ('LEARN', 'CARE', 'CONNECT')),
  stage development_stage NOT NULL DEFAULT 'PRESENT',
  event_title TEXT NOT NULL,
  event_summary TEXT NOT NULL,
  is_confidential BOOLEAN NOT NULL DEFAULT FALSE,
  recorded_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip_address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- INDEXES
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_students_uid ON public.students(student_uid);
CREATE INDEX IF NOT EXISTS idx_classroom_students_classroom ON public.classroom_students(classroom_id);
CREATE INDEX IF NOT EXISTS idx_classroom_students_mentor ON public.classroom_students(assigned_mentor_id);
CREATE INDEX IF NOT EXISTS idx_learning_resp_student ON public.student_learning_responses(student_id);
CREATE INDEX IF NOT EXISTS idx_learning_resp_topic ON public.student_learning_responses(topic_id);
CREATE INDEX IF NOT EXISTS idx_wellbeing_student_date ON public.wellbeing_checkins(student_id, checkin_date DESC);
CREATE INDEX IF NOT EXISTS idx_support_requests_student ON public.support_requests(student_id);
CREATE INDEX IF NOT EXISTS idx_journal_student_date ON public.journal_entries(student_id, entry_date DESC);
CREATE INDEX IF NOT EXISTS idx_tickets_student ON public.tickets(student_id);
CREATE INDEX IF NOT EXISTS idx_tickets_status ON public.tickets(status);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_progress_history_student ON public.progress_history(student_id, occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON public.audit_logs(actor_user_id, created_at DESC);

-- ----------------------------------------------------------------------------
-- ROW-LEVEL SECURITY (RLS) HELPERS & POLICIES
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS user_role
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT role FROM public.users WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.is_assigned_staff_for_student(target_student_id UUID)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.classroom_students cs
    LEFT JOIN public.teachers t ON t.id = cs.assigned_mentor_id
    LEFT JOIN public.counsellors c ON c.id = cs.assigned_counsellor_id
    LEFT JOIN public.classrooms cl ON cl.id = cs.classroom_id
    LEFT JOIN public.teachers lt ON lt.id = cl.lead_teacher_id
    WHERE cs.student_id = target_student_id
      AND (t.user_id = auth.uid() OR c.user_id = auth.uid() OR lt.user_id = auth.uid())
  ) OR public.current_user_role() = 'admin';
$$;

CREATE OR REPLACE FUNCTION public.is_authorised_counsellor_for_student(target_student_id UUID)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.classroom_students cs
    JOIN public.counsellors c ON c.id = cs.assigned_counsellor_id
    WHERE cs.student_id = target_student_id
      AND c.user_id = auth.uid()
      AND c.confidential_clearance = TRUE
  ) OR public.current_user_role() = 'admin';
$$;

-- Enable RLS across all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.counsellors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_access_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classrooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classroom_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weekly_checklists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_learning_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_interests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_growth_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wellbeing_checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.counsellor_followups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.communication_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_activity_observations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentoring_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.progress_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Users: self read/update; staff can read assigned profiles
CREATE POLICY users_self_select ON public.users FOR SELECT USING (id = auth.uid() OR public.current_user_role() IN ('teacher', 'mentor', 'counsellor', 'admin'));
CREATE POLICY users_self_update ON public.users FOR UPDATE USING (id = auth.uid());

-- Students: student reads own; assigned staff read assigned students
CREATE POLICY students_access ON public.students FOR SELECT USING (
  user_id = auth.uid() OR public.is_assigned_staff_for_student(id)
);

-- Staff credentials: NO direct client SELECT/INSERT/UPDATE (Edge Functions use service_role)
CREATE POLICY staff_creds_deny_all ON public.staff_access_credentials FOR ALL USING (FALSE);

-- Learning responses, interests, achievements, goals: student owns + assigned staff reads/annotates
CREATE POLICY learning_resp_student ON public.student_learning_responses FOR ALL USING (
  EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.user_id = auth.uid())
);
CREATE POLICY learning_resp_staff_read ON public.student_learning_responses FOR SELECT USING (
  public.is_assigned_staff_for_student(student_id)
);
CREATE POLICY learning_resp_staff_update ON public.student_learning_responses FOR UPDATE USING (
  public.is_assigned_staff_for_student(student_id)
);

CREATE POLICY interests_owner ON public.student_interests FOR ALL USING (
  EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.user_id = auth.uid())
);
CREATE POLICY interests_staff_read ON public.student_interests FOR SELECT USING (
  public.is_assigned_staff_for_student(student_id)
);

CREATE POLICY achievements_owner ON public.student_achievements FOR ALL USING (
  EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.user_id = auth.uid())
);
CREATE POLICY achievements_staff_read ON public.student_achievements FOR SELECT USING (
  public.is_assigned_staff_for_student(student_id)
);

CREATE POLICY goals_owner ON public.student_growth_goals FOR ALL USING (
  EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.user_id = auth.uid())
  OR public.is_assigned_staff_for_student(student_id)
);

-- CARE: Confidential well-being check-ins ONLY accessible by student & assigned cleared counsellor
CREATE POLICY wellbeing_student_own ON public.wellbeing_checkins FOR ALL USING (
  EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.user_id = auth.uid())
);
CREATE POLICY wellbeing_counsellor_read ON public.wellbeing_checkins FOR SELECT USING (
  share_summary_with_counsellor = TRUE AND public.is_authorised_counsellor_for_student(student_id)
);

CREATE POLICY support_req_student ON public.support_requests FOR ALL USING (
  EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.user_id = auth.uid())
);
CREATE POLICY support_req_counsellor ON public.support_requests FOR ALL USING (
  public.is_authorised_counsellor_for_student(student_id)
);

CREATE POLICY followups_counsellor ON public.counsellor_followups FOR ALL USING (
  EXISTS (SELECT 1 FROM public.counsellors c WHERE c.id = counsellor_id AND c.user_id = auth.uid())
);

-- CONNECT: Journal entries STRICTLY private by default; shared only if is_shared_with_mentor = TRUE
CREATE POLICY journal_student_own ON public.journal_entries FOR ALL USING (
  EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.user_id = auth.uid())
);
CREATE POLICY journal_mentor_shared_read ON public.journal_entries FOR SELECT USING (
  is_shared_with_mentor = TRUE AND public.is_assigned_staff_for_student(student_id)
);

CREATE POLICY mentoring_participants ON public.mentoring_sessions FOR ALL USING (
  EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.user_id = auth.uid())
  OR EXISTS (SELECT 1 FROM public.teachers t WHERE t.id = mentor_id AND t.user_id = auth.uid())
);

CREATE POLICY messages_participants ON public.messages FOR ALL USING (
  sender_user_id = auth.uid() OR recipient_user_id = auth.uid()
);

-- Tickets: confidential safeguarding tickets restricted to assigned counsellor/admin
CREATE POLICY tickets_student ON public.tickets FOR ALL USING (
  EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.user_id = auth.uid())
);
CREATE POLICY tickets_staff ON public.tickets FOR ALL USING (
  (is_confidential_safeguarding = FALSE AND public.is_assigned_staff_for_student(student_id))
  OR (is_confidential_safeguarding = TRUE AND public.is_authorised_counsellor_for_student(student_id))
);

CREATE POLICY notifications_own ON public.notifications FOR ALL USING (user_id = auth.uid());

CREATE POLICY progress_history_access ON public.progress_history FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.user_id = auth.uid())
  OR (is_confidential = FALSE AND public.is_assigned_staff_for_student(student_id))
  OR (is_confidential = TRUE AND public.is_authorised_counsellor_for_student(student_id))
);

CREATE POLICY audit_logs_admin_only ON public.audit_logs FOR SELECT USING (
  public.current_user_role() = 'admin'
);
