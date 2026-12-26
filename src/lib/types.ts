import type { ApplicationStage } from "./config";

export type AtsType = "greenhouse" | "lever" | "ashby" | "smartrecruiters";
export type InternshipSource = AtsType | "demo_seed";
export type WorkMode = "remote" | "hybrid" | "onsite";
export type WorkModePref = WorkMode | "any";
export type ChanceLabel = "Strong fit" | "Good fit" | "Fair" | "Long shot";

export interface AlertPrefs {
  email_digest: boolean;
  in_app: boolean;
  deadline_days_before: number;
}

export interface UserAccount {
  id: string;
  email: string;
  password_hash: string;
  role: "user" | "admin";
  created_at: string;
}

export interface AuthSession {
  id: string;
  user_id: string;
  token_hash: string;
  remember_me: boolean;
  expires_at: string;
  created_at: string;
  last_used_at: string;
  user_agent?: string;
}

export interface Profile {
  user_id: string;
  email: string;
  full_name: string;
  role: "user" | "admin";
  college: string;
  degree: string;
  branch: string;
  study_year: string;
  grad_year: number | null;
  city: string;
  state?: string;
  country: string;
  work_mode_pref: WorkModePref;
  paid_only: boolean;
  min_stipend: number | null;
  domains: string[];
  skills: string[];
  availability_start: string | null;
  duration_months: number | null;
  hours_per_week: number | null;
  profile_completeness: number;
  onboarding_completed: boolean;
  alert_prefs: AlertPrefs;
  streak_days: number;
  last_active_date: string | null;
  first_apply_celebrated: boolean;
  theme_pref: "dark" | "light";
  created_at: string;
  updated_at: string;
}

export interface ParsedResume {
  full_name?: string;
  email?: string;
  phone?: string;
  summary?: string;
  skills: string[];
  education: Array<{ school: string; degree?: string; year?: string }>;
  projects: Array<{ name: string; description?: string; tech?: string[] }>;
  experience: Array<{ role: string; company?: string; duration?: string; highlights?: string[] }>;
  certifications: string[];
}

export interface ResumeRecord {
  id: string;
  user_id: string;
  version: number;
  file_name: string;
  file_url: string | null;
  raw_text: string;
  parsed_json: ParsedResume;
  embedding: number[];
  ats_score: number;
  ats_tips: string[];
  parser_mode: "gemini" | "regex";
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Company {
  id: string;
  slug: string;
  name: string;
  logo_url: string | null;
  ats_type: AtsType;
  board_token: string;
  official_domain: string;
  description: string;
  enabled: boolean;
  last_sync: string | null;
  health: "healthy" | "degraded" | "dead" | "unknown";
  health_message: string | null;
  consecutive_failures: number;
  created_at: string;
}

export interface Internship {
  id: string;
  company_id: string;
  company_name?: string;
  company_slug?: string;
  company_domain?: string;
  company_logo_url?: string | null;
  source: InternshipSource;
  external_id: string;
  title: string;
  department: string | null;
  description_text: string;
  description_html: string;
  skills_required: string[];
  skills_nice_to_have: string[];
  skills_extracted: string[];
  domain: string;
  location: string;
  state?: string;
  country: string;
  work_mode: WorkMode;
  paid: boolean | null;
  stipend_min: number | null;
  stipend_max: number | null;
  stipend_currency: string | null;
  stipend_period: string | null;
  duration: string | null;
  eligibility_years: string[];
  deadline: string | null;
  posted_at: string | null;
  source_url: string;
  apply_url: string;
  status: "live" | "closed";
  consecutive_misses: number;
  is_demo_seed: boolean;
  first_seen: string;
  last_seen: string;
  embedding: number[];
}

export interface MatchComponents {
  semantic: number; // 0-100 (45% weight)
  skill_overlap: number; // 0-100 (30% weight)
  profile_fit: number; // 0-100 (15% weight)
  freshness: number; // 0-100 (10% weight)
  required_matched: number;
  required_total: number;
  nice_matched: number;
  nice_total: number;
  weights: { semantic: 0.45; skill_overlap: 0.3; profile_fit: 0.15; freshness: 0.1 };
}

export interface MatchRecord {
  id: string;
  user_id: string;
  internship_id: string;
  score_0_to_5: number;
  raw_score_0_to_100: number;
  components_json: MatchComponents;
  matched_skills: string[];
  missing_skills: string[];
  eligibility_passed: boolean;
  eligibility_notes: string[];
  chance_label: ChanceLabel;
  near_miss_reason: string | null;
  computed_at: string;
}

export interface EnrichedInternship extends Internship {
  company: Pick<Company, "id" | "slug" | "name" | "official_domain" | "logo_url" | "ats_type" | "health">;
  match: MatchRecord | null;
  saved: boolean;
  application: ApplicationRecord | null;
}

export interface ApplicationRecord {
  id: string;
  user_id: string;
  internship_id: string;
  stage: ApplicationStage;
  applied_at: string | null;
  notes: string;
  follow_up_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SavedJob {
  id: string;
  user_id: string;
  internship_id: string;
  created_at: string;
}

export interface AlertRule {
  id: string;
  user_id: string;
  name: string;
  keyword: string;
  domains: string[];
  paid_only: boolean;
  location: string;
  work_mode: WorkModePref;
  frequency: "instant" | "daily" | "weekly";
  enabled: boolean;
  last_sent_at: string | null;
  created_at: string;
}

export interface NotificationItem {
  id: string;
  user_id: string;
  title: string;
  body: string;
  type: "alert" | "deadline" | "ingest" | "match" | "system";
  href: string | null;
  read: boolean;
  created_at: string;
}

export interface IngestRun {
  id: string;
  source: string;
  company_slug: string | null;
  fetched: number;
  new_count: number;
  updated_count: number;
  closed_count: number;
  scam_rejected: number;
  errors: string[];
  duration_ms: number;
  mode: "live" | "demo_seed" | "mixed";
  created_at: string;
}

export interface FeatureFlag {
  key: string;
  enabled: boolean;
  description: string;
  updated_at: string;
}

export interface LocalDatabase {
  schema_version: number;
  migrations_applied: string[];
  users: UserAccount[];
  sessions: AuthSession[];
  profiles: Profile[];
  resumes: ResumeRecord[];
  companies: Company[];
  internships: Internship[];
  matches: MatchRecord[];
  applications: ApplicationRecord[];
  saved_jobs: SavedJob[];
  alerts: AlertRule[];
  notifications: NotificationItem[];
  ingest_runs: IngestRun[];
  feature_flags: FeatureFlag[];
  email_logs: Array<{ id: string; to: string; subject: string; preview: string; sent_at: string }>;
}
