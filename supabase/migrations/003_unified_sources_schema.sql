-- ============================================================
-- Study-InternPilot Migration 003: Unified 74-Source Schema
-- Additive, non-destructive migration (preserves all user tables)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.source_registry (
  id TEXT PRIMARY KEY,
  number INTEGER NOT NULL UNIQUE,
  name TEXT NOT NULL,
  tier TEXT NOT NULL CHECK (tier IN ('1A', '1B', '2', '3', '4')),
  url TEXT NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'unavailable' CHECK (status IN ('active', 'unavailable', 'disabled')),
  schedule TEXT NOT NULL DEFAULT 'daily',
  method TEXT NOT NULL DEFAULT 'portal_stub',
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  trust_score INTEGER NOT NULL DEFAULT 60,
  reason TEXT NOT NULL DEFAULT '',
  last_synced_at TIMESTAMPTZ,
  fetched_count INTEGER NOT NULL DEFAULT 0,
  live_count INTEGER NOT NULL DEFAULT 0,
  error_log TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Extend internships table safely for unified schema fields
ALTER TABLE public.internships
  ADD COLUMN IF NOT EXISTS sector TEXT NOT NULL DEFAULT 'private',
  ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'tech',
  ADD COLUMN IF NOT EXISTS location_city TEXT,
  ADD COLUMN IF NOT EXISTS location_state TEXT,
  ADD COLUMN IF NOT EXISTS is_remote BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS duration_months NUMERIC,
  ADD COLUMN IF NOT EXISTS start_date DATE,
  ADD COLUMN IF NOT EXISTS is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS trust_score INTEGER NOT NULL DEFAULT 85,
  ADD COLUMN IF NOT EXISTS tags TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS fetched_at TIMESTAMPTZ DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS raw_payload JSONB;

CREATE INDEX IF NOT EXISTS idx_internships_sector ON public.internships(sector);
CREATE INDEX IF NOT EXISTS idx_internships_state ON public.internships(location_state);
CREATE INDEX IF NOT EXISTS idx_internships_verified ON public.internships(is_verified);
CREATE INDEX IF NOT EXISTS idx_internships_expires ON public.internships(expires_at);
