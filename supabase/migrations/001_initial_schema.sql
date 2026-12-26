-- ============================================================
-- Study-InternPilot Migration 001: Core Relational Schema
-- Safe, additive, idempotent migration (never drops user tables)
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "vector";

-- 1. PROFILES (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL DEFAULT '',
  full_name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  college TEXT NOT NULL DEFAULT '',
  degree TEXT NOT NULL DEFAULT '',
  branch TEXT NOT NULL DEFAULT '',
  study_year TEXT NOT NULL DEFAULT '',
  grad_year INTEGER,
  city TEXT NOT NULL DEFAULT '',
  country TEXT NOT NULL DEFAULT '',
  work_mode_pref TEXT NOT NULL DEFAULT 'any' CHECK (work_mode_pref IN ('remote', 'hybrid', 'onsite', 'any')),
  paid_only BOOLEAN NOT NULL DEFAULT FALSE,
  min_stipend NUMERIC,
  domains TEXT[] NOT NULL DEFAULT '{}',
  skills TEXT[] NOT NULL DEFAULT '{}',
  availability_start DATE,
  duration_months INTEGER,
  hours_per_week INTEGER,
  profile_completeness INTEGER NOT NULL DEFAULT 0 CHECK (profile_completeness BETWEEN 0 AND 100),
  onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
  alert_prefs JSONB NOT NULL DEFAULT '{"email_digest": true, "in_app": true, "deadline_days_before": 5}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. RESUMES (version history preserved)
CREATE TABLE IF NOT EXISTS public.resumes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  version INTEGER NOT NULL DEFAULT 1,
  file_name TEXT NOT NULL,
  file_url TEXT,
  raw_text TEXT NOT NULL DEFAULT '',
  parsed_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  embedding vector(768),
  ats_score INTEGER NOT NULL DEFAULT 0,
  parser_mode TEXT NOT NULL DEFAULT 'regex',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_resumes_user_active ON public.resumes(user_id, is_active);

-- 3. COMPANIES (admin-curated official ATS allowlist)
CREATE TABLE IF NOT EXISTS public.companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  logo_url TEXT,
  ats_type TEXT NOT NULL CHECK (ats_type IN ('greenhouse', 'lever', 'ashby', 'smartrecruiters')),
  board_token TEXT NOT NULL,
  official_domain TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  last_sync TIMESTAMPTZ,
  health TEXT NOT NULL DEFAULT 'unknown' CHECK (health IN ('healthy', 'degraded', 'dead', 'unknown')),
  health_message TEXT,
  consecutive_failures INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(ats_type, board_token)
);

-- 4. INTERNSHIPS (normalized across all ATS adapters)
CREATE TABLE IF NOT EXISTS public.internships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  source TEXT NOT NULL CHECK (source IN ('greenhouse', 'lever', 'ashby', 'smartrecruiters', 'demo_seed')),
  external_id TEXT NOT NULL,
  title TEXT NOT NULL,
  department TEXT,
  description_text TEXT NOT NULL DEFAULT '',
  description_html TEXT NOT NULL DEFAULT '',
  skills_required TEXT[] NOT NULL DEFAULT '{}',
  skills_nice_to_have TEXT[] NOT NULL DEFAULT '{}',
  skills_extracted TEXT[] NOT NULL DEFAULT '{}',
  domain TEXT NOT NULL DEFAULT 'Software Engineering',
  location TEXT NOT NULL DEFAULT '',
  country TEXT NOT NULL DEFAULT '',
  work_mode TEXT NOT NULL DEFAULT 'onsite' CHECK (work_mode IN ('remote', 'hybrid', 'onsite')),
  paid BOOLEAN,
  stipend_min NUMERIC,
  stipend_max NUMERIC,
  stipend_currency TEXT,
  stipend_period TEXT,
  duration TEXT,
  eligibility_years TEXT[] NOT NULL DEFAULT '{}',
  deadline DATE,
  posted_at TIMESTAMPTZ,
  source_url TEXT NOT NULL,
  apply_url TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'live' CHECK (status IN ('live', 'closed')),
  consecutive_misses INTEGER NOT NULL DEFAULT 0,
  is_demo_seed BOOLEAN NOT NULL DEFAULT FALSE,
  first_seen TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  embedding vector(768),
  UNIQUE(source, external_id)
);
CREATE INDEX IF NOT EXISTS idx_internships_status ON public.internships(status);
CREATE INDEX IF NOT EXISTS idx_internships_company ON public.internships(company_id);
CREATE INDEX IF NOT EXISTS idx_internships_domain ON public.internships(domain);

-- 5. MATCHES (cached explainable scores)
CREATE TABLE IF NOT EXISTS public.matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  internship_id UUID NOT NULL REFERENCES public.internships(id) ON DELETE CASCADE,
  score_0_to_5 NUMERIC(2,1) NOT NULL CHECK (score_0_to_5 BETWEEN 0 AND 5),
  raw_score_0_to_100 NUMERIC(5,2) NOT NULL,
  components_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  matched_skills TEXT[] NOT NULL DEFAULT '{}',
  missing_skills TEXT[] NOT NULL DEFAULT '{}',
  eligibility_passed BOOLEAN NOT NULL DEFAULT TRUE,
  eligibility_notes TEXT[] NOT NULL DEFAULT '{}',
  chance_label TEXT NOT NULL CHECK (chance_label IN ('Strong fit', 'Good fit', 'Fair', 'Long shot')),
  near_miss_reason TEXT,
  computed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, internship_id)
);
CREATE INDEX IF NOT EXISTS idx_matches_user_score ON public.matches(user_id, score_0_to_5 DESC);

-- 6. APPLICATIONS (Tracker Kanban)
CREATE TABLE IF NOT EXISTS public.applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  internship_id UUID NOT NULL REFERENCES public.internships(id) ON DELETE CASCADE,
  stage TEXT NOT NULL DEFAULT 'applied' CHECK (stage IN ('saved', 'applied', 'assessment', 'interview', 'offer', 'rejected')),
  applied_at TIMESTAMPTZ,
  notes TEXT NOT NULL DEFAULT '',
  follow_up_at DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, internship_id)
);

-- 7. SAVED JOBS
CREATE TABLE IF NOT EXISTS public.saved_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  internship_id UUID NOT NULL REFERENCES public.internships(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, internship_id)
);

-- 8. ALERTS & NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  keyword TEXT NOT NULL DEFAULT '',
  domains TEXT[] NOT NULL DEFAULT '{}',
  paid_only BOOLEAN NOT NULL DEFAULT FALSE,
  location TEXT NOT NULL DEFAULT '',
  work_mode TEXT NOT NULL DEFAULT 'any',
  frequency TEXT NOT NULL DEFAULT 'weekly' CHECK (frequency IN ('instant', 'daily', 'weekly')),
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  last_sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'alert',
  href TEXT,
  read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. INGEST RUNS
CREATE TABLE IF NOT EXISTS public.ingest_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source TEXT NOT NULL,
  company_slug TEXT,
  fetched INTEGER NOT NULL DEFAULT 0,
  new_count INTEGER NOT NULL DEFAULT 0,
  updated_count INTEGER NOT NULL DEFAULT 0,
  closed_count INTEGER NOT NULL DEFAULT 0,
  scam_rejected INTEGER NOT NULL DEFAULT 0,
  errors JSONB NOT NULL DEFAULT '[]'::jsonb,
  duration_ms INTEGER NOT NULL DEFAULT 0,
  mode TEXT NOT NULL DEFAULT 'live',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security (RLS) on user-scoped tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own profile" ON public.profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users manage own resumes" ON public.resumes FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users read own matches" ON public.matches FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users manage own applications" ON public.applications FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users manage own saved_jobs" ON public.saved_jobs FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users manage own alerts" ON public.alerts FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users manage own notifications" ON public.notifications FOR ALL USING (auth.uid() = user_id);
