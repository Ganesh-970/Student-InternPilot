-- ============================================================
-- Study-InternPilot Migration 002: Gamification Streaks & Flags
-- Additive migration — preserves all existing user data
-- ============================================================

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS streak_days INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS last_active_date DATE,
  ADD COLUMN IF NOT EXISTS first_apply_celebrated BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS theme_pref TEXT NOT NULL DEFAULT 'dark';

CREATE TABLE IF NOT EXISTS public.feature_flags (
  key TEXT PRIMARY KEY,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  description TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.feature_flags (key, enabled, description) VALUES
  ('ai_cover_letter', TRUE, 'Enable AI-generated tailored cover letters (Gemini or template fallback)'),
  ('ai_resume_tips', TRUE, 'Enable role-specific resume improvement suggestions'),
  ('demo_seed_fallback', TRUE, 'Automatically fall back to clearly-labeled demo internships if live ATS calls fail'),
  ('smartrecruiters_adapter', TRUE, 'Enable stretch-goal SmartRecruiters ATS ingestion adapter'),
  ('weekly_email_digest', TRUE, 'Enable weekly alert digest generation via Resend or console log')
ON CONFLICT (key) DO NOTHING;

-- Vector similarity helper for matching engine
CREATE OR REPLACE FUNCTION public.match_internships_semantic(
  query_embedding vector(768),
  match_limit INT DEFAULT 100
)
RETURNS TABLE (internship_id UUID, similarity FLOAT)
LANGUAGE sql STABLE
AS $$
  SELECT i.id, 1 - (i.embedding <=> query_embedding) AS similarity
  FROM public.internships i
  WHERE i.status = 'live' AND i.embedding IS NOT NULL
  ORDER BY i.embedding <=> query_embedding
  LIMIT match_limit;
$$;
