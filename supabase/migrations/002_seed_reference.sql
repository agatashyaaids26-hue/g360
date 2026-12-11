-- ============================================================================
-- GROWTH360 — Reference Seed Script (70-Student Fictional Classroom Model)
-- ============================================================================
-- Run AFTER 001_schema.sql in Supabase SQL Editor.
-- All records here are fictional demonstration data for classroom prototyping.
-- ============================================================================

INSERT INTO public.classrooms (id, name, grade_section, academic_year)
VALUES
  ('11111111-1111-4111-8111-111111111101', 'Grade 10 — Horizon Cohort A', '10-A', '2026-27'),
  ('11111111-1111-4111-8111-111111111102', 'Grade 10 — Horizon Cohort B', '10-B', '2026-27')
ON CONFLICT (id) DO NOTHING;

-- Generate 70 fictional student profiles in public.students?
-- Note: In live Supabase Auth, public.users references auth.users(id).
-- Create auth users via Supabase Admin API / Dashboard first, or link student records once auth users sign up.
-- Subjects & Weekly Checklists for Classroom 10-A:
INSERT INTO public.subjects (id, classroom_id, code, name)
VALUES
  ('22222222-2222-4222-8222-222222222101', '11111111-1111-4111-8111-111111111101', 'MATH-10', 'Mathematics'),
  ('22222222-2222-4222-8222-222222222102', '11111111-1111-4111-8111-111111111101', 'SCI-10', 'Integrated Science'),
  ('22222222-2222-4222-8222-222222222103', '11111111-1111-4111-8111-111111111101', 'ENG-10', 'English & Expression'),
  ('22222222-2222-4222-8222-222222222104', '11111111-1111-4111-8111-111111111101', 'CS-10', 'Computational Thinking'),
  ('22222222-2222-4222-8222-222222222105', '11111111-1111-4111-8111-111111111101', 'SOC-10', 'Civic & Global Studies')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.weekly_checklists (id, classroom_id, subject_id, week_label, week_start)
VALUES
  ('33333333-3333-4333-8333-333333333101', '11111111-1111-4111-8111-111111111101', '22222222-2222-4222-8222-222222222101', 'Week 12 — Algebra & Roots', '2026-12-07'),
  ('33333333-3333-4333-8333-333333333102', '11111111-1111-4111-8111-111111111101', '22222222-2222-4222-8222-222222222102', 'Week 12 — Optics & Energy', '2026-12-07')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.topics (id, checklist_id, subject_id, chapter_name, title, description)
VALUES
  ('44444444-4444-4444-8444-444444444101', '33333333-3333-4333-8333-333333333101', '22222222-2222-4222-8222-222222222101', 'Chapter 4: Quadratic Equations', 'Quadratic Equations & Discriminant', 'Solving roots by factorisation and quadratic formula'),
  ('44444444-4444-4444-8444-444444444102', '33333333-3333-4333-8333-333333333101', '22222222-2222-4222-8222-222222222101', 'Chapter 5: Arithmetic Progressions', 'Nth Term & Sum Patterns', 'Real-world sequence modelling'),
  ('44444444-4444-4444-8444-444444444103', '33333333-3333-4333-8333-333333333102', '22222222-2222-4222-8222-222222222102', 'Chapter 9: Light & Refraction', 'Lens Formula & Ray Diagrams', 'Concave and convex lens image formation'),
  ('44444444-4444-4444-8444-444444444104', '33333333-3333-4333-8333-333333333102', '22222222-2222-4222-8222-222222222102', 'Chapter 10: Chemical Reactions', 'Balancing Redox Equations', 'Identifying oxidation and reduction in daily systems')
ON CONFLICT (id) DO NOTHING;
