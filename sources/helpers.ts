import { readDb } from "../src/lib/db/local-store";
import type { Internship } from "../src/lib/types";
import { inferStateFromLocation } from "../src/lib/countries";
import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter, type UnifiedInternship } from "./schema";

export function normalizeExistingToUnified(item: Internship): UnifiedInternship {
  const now = new Date();
  const expires = item.deadline
    ? new Date(item.deadline).toISOString()
    : new Date(now.getTime() + 30 * 86400000).toISOString();
  const cityPart = item.location.split(",")[0]?.trim() || item.location;
  const state = item.state || inferStateFromLocation(item.location, item.country);
  const category = item.domain.toLowerCase().includes("design")
    ? "design"
    : item.domain.toLowerCase().includes("finance") || item.domain.toLowerCase().includes("quant")
    ? "finance"
    : item.domain.toLowerCase().includes("operations")
    ? "marketing"
    : item.domain.toLowerCase().includes("research")
    ? "research"
    : "tech";

  return {
    id: item.id,
    source: item.source,
    source_url: item.source_url,
    title: item.title,
    company: item.company_name ?? "Verified Company",
    company_logo: item.company_logo_url ?? null,
    location_city: cityPart,
    location_state: state || "Pan-India / Global",
    is_remote: item.work_mode === "remote",
    stipend_min: item.stipend_min,
    stipend_max: item.stipend_max,
    duration_months: item.duration
      ? (() => {
          const m = /(\d+)/.exec(item.duration);
          if (!m) return null;
          return /week/i.test(item.duration) ? Math.max(1, Math.round(Number(m[1]) / 4)) : Number(m[1]);
        })()
      : null,
    start_date: null,
    posted_date: item.posted_at,
    deadline: item.deadline,
    category,
    sector: /paytm|zeta|ramp|notion|replit|modal|perplexity|sierra|benchling/i.test(item.company_name ?? "")
      ? "startup"
      : "private",
    eligibility: {
      years_of_study: item.eligibility_years,
      branches: ["All eligible branches"],
      degrees: ["UG", "PG"],
    },
    apply_url: item.apply_url,
    description: item.description_text,
    tags: Array.from(new Set(item.skills_extracted)).slice(0, 12),
    is_verified: false,
    trust_score: TRUST_SCORES["3"],
    fetched_at: item.last_seen,
    expires_at: expires,
    raw_payload: { external_id: item.external_id, source: item.source },
  };
}

export function createLiveAtsAdapter(
  id: "greenhouse" | "lever" | "ashby" | "smartrecruiters",
  number: number,
  name: string,
  url: string,
  reason: string
): SourceAdapter {
  return {
    meta: {
      id,
      number,
      name,
      tier: "3",
      tier_label: "Company Career Pages & Public ATS",
      url,
      enabled: true,
      status: "active",
      schedule: SCHEDULE_BY_TIER["3"],
      method: "public_api",
      is_verified: false,
      trust_score: TRUST_SCORES["3"],
      credentials_env: [],
      reason,
    },
    async fetch() {
      const db = readDb();
      return db.internships
        .filter((i) => i.source === id && i.status === "live" && !i.is_demo_seed)
        .map(normalizeExistingToUnified);
    },
  };
}
