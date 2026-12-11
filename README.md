# GROWTH360

**Beyond Marks. Beyond Classrooms. Beyond Expectations.**
*Understand. Care. Connect. Nurture.*

GROWTH360 is a full-stack, student-centric educational development platform integrating **LEARN**, **CARE**, and **CONNECT** across separate **Student** and **Staff** portals.

## Technology Stack (Free & Open-Source)
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS v4, Motion (`motion/react`), Lucide React, Recharts
- **Backend & Database**: Supabase PostgreSQL (26 relational tables + Row-Level Security), Supabase Auth (Email/Password, Google & Apple OAuth), Supabase Edge Functions (`verify-staff-token`, `ai-insights`, `audit-log`), Supabase Storage
- **AI (Optional & Toggleable)**: Gemini API free-tier via Edge Function with deterministic local fallback (strictly excludes confidential CARE & private journal records)
- **Hosting**: Cloudflare Pages (`public/_redirects` included for SPA routing)

## Getting Started
```bash
npm install
npm run dev
```

## Connecting Live Supabase Backend
1. Copy `.env.example` to `.env` and populate `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
2. Run [`supabase/migrations/001_schema.sql`](./supabase/migrations/001_schema.sql) and [`supabase/migrations/002_seed_reference.sql`](./supabase/migrations/002_seed_reference.sql).
3. Deploy the Edge Functions in `supabase/functions/`.

When `.env` is unconfigured, GROWTH360 intentionally refuses to simulate live authentication and offers an explicitly labeled **Fictional Demonstration Sandbox (70-Student Classroom)** for offline review.
