// Unified Internship Schema & Source Adapter Interface (all 74 sources normalize here)

export type SourceTier = "1A" | "1B" | "2" | "3" | "4";
export type SourceStatus = "active" | "unavailable" | "disabled";
export type SourceMethod = "public_api" | "licensed_api" | "dataset" | "portal_stub";
export type InternshipSector = "private" | "government" | "startup" | "PSU";

export interface UnifiedInternship {
  id: string;
  source: string;
  source_url: string;
  title: string;
  company: string;
  company_logo: string | null;
  location_city: string;
  location_state: string;
  is_remote: boolean;
  stipend_min: number | null;
  stipend_max: number | null;
  duration_months: number | null;
  start_date: string | null;
  posted_date: string | null;
  deadline: string | null;
  category: string; // tech / design / marketing / finance / government / research / operations / core
  sector: InternshipSector;
  eligibility: {
    years_of_study: string[];
    branches: string[];
    degrees: string[];
  };
  apply_url: string;
  description: string;
  tags: string[];
  is_verified: boolean; // true for Tier 1A Central Government sources
  trust_score: number; // higher wins during deduplication merge
  fetched_at: string;
  expires_at: string;
  raw_payload: unknown;
}

export interface SourceMeta {
  id: string;
  number: number;
  name: string;
  tier: SourceTier;
  tier_label: string;
  url: string;
  enabled: boolean;
  status: SourceStatus;
  schedule: "daily" | "every_6h" | "every_12h" | "manual";
  method: SourceMethod;
  is_verified: boolean;
  trust_score: number;
  credentials_env: string[];
  reason: string;
}

export interface SourceAdapter {
  meta: SourceMeta;
  fetch(): Promise<UnifiedInternship[]>;
}

// Trust score hierarchy for deduplication winner selection:
// Government (100) > Company ATS (85) > Internshala/Unstop (70) > Aggregators/Datasets (60) > General boards (50)
export const TRUST_SCORES: Record<SourceTier, number> = {
  "1A": 100,
  "1B": 92,
  "3": 85,
  "4": 65,
  "2": 60,
};

export const SCHEDULE_BY_TIER: Record<SourceTier, SourceMeta["schedule"]> = {
  "1A": "daily",
  "1B": "daily",
  "2": "every_12h",
  "3": "every_6h",
  "4": "every_6h",
};
