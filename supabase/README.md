# GROWTH360 Supabase Backend Setup

## 1. Free-Tier Supabase Project
1. Create a free Supabase project at https://supabase.com.
2. Run `supabase/migrations/001_schema.sql` in the SQL Editor, followed by `002_seed_reference.sql`.
3. Enable Email/Password, Google OAuth, and Apple OAuth in **Authentication → Providers**.
4. Create a private storage bucket named `ticket-attachments` with authenticated upload policies.

## 2. Edge Functions (Server-Side Security & AI)
Deploy the three Edge Functions:
- `verify-staff-token`: Validates hashed staff credentials in `staff_access_credentials` (SHA-256 + salt, expiry, revocation, audit log).
- `ai-insights`: Calls Gemini API (`GEMINI_API_KEY` secret) on non-sensitive LEARN/CONNECT/Profile data only.
- `audit-log`: Records sensitive operations into `audit_logs`.

## 3. Environment Variables
Copy `.env.example` to `.env` and fill in:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

When these are blank, GROWTH360 refuses to simulate live authentication and shows the configuration state on login screens, while permitting entry into the explicitly badged **Fictional Demonstration Sandbox (70-Student Classroom)** for offline hackathon evaluation.
