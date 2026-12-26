import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter, type UnifiedInternship } from "./schema";

const HAS_KEY = Boolean(process.env.RAPIDAPI_KEY || process.env.JSEARCH_API_KEY);

// #73 JSearch API (RapidAPI) — Licensed LinkedIn + Indeed + Glassdoor internship listings
export const jsearchAdapter: SourceAdapter = {
  meta: {
    id: "jsearch",
    number: 73,
    name: "JSearch API (RapidAPI)",
    tier: "4",
    tier_label: "Ready-Made APIs, Scrapers & Datasets",
    url: "https://rapidapi.com/letscrape-6bRBa3QguO5/api/jsearch",
    enabled: HAS_KEY,
    status: HAS_KEY ? "active" : "unavailable",
    schedule: SCHEDULE_BY_TIER["4"],
    method: "licensed_api",
    is_verified: false,
    trust_score: TRUST_SCORES["4"],
    credentials_env: ["RAPIDAPI_KEY"],
    reason: HAS_KEY
      ? "Licensed RapidAPI JSearch key detected."
      : "Requires RAPIDAPI_KEY in .env.local to fetch licensed India internship listings.",
  },
  async fetch(): Promise<UnifiedInternship[]> {
    const key = process.env.RAPIDAPI_KEY || process.env.JSEARCH_API_KEY;
    if (!key) return [];
    try {
      const res = await fetch(
        "https://jsearch.p.rapidapi.com/search?query=software%20intern%20india&page=1&num_pages=2&date_posted=month",
        {
          headers: { "X-RapidAPI-Key": key, "X-RapidAPI-Host": "jsearch.p.rapidapi.com" },
          signal: AbortSignal.timeout(12000),
        }
      );
      if (!res.ok) return [];
      const data = (await res.json()) as { data?: Array<Record<string, unknown>> };
      const now = new Date();
      return (data.data ?? []).map((j) => ({
        id: `jsearch_${String(j.job_id ?? Math.random())}`,
        source: "jsearch",
        source_url: String(j.job_apply_link ?? ""),
        title: String(j.job_title ?? "Internship"),
        company: String(j.employer_name ?? "Company"),
        company_logo: typeof j.employer_logo === "string" ? j.employer_logo : null,
        location_city: String(j.job_city ?? "India"),
        location_state: String(j.job_state ?? "Pan-India"),
        is_remote: Boolean(j.job_is_remote),
        stipend_min: typeof j.job_min_salary === "number" ? j.job_min_salary : null,
        stipend_max: typeof j.job_max_salary === "number" ? j.job_max_salary : null,
        duration_months: null,
        start_date: null,
        posted_date: typeof j.job_posted_at_datetime_utc === "string" ? j.job_posted_at_datetime_utc : now.toISOString(),
        deadline: typeof j.job_offer_expiration_datetime_utc === "string" ? j.job_offer_expiration_datetime_utc.slice(0, 10) : null,
        category: "tech",
        sector: "private",
        eligibility: { years_of_study: [], branches: [], degrees: [] },
        apply_url: String(j.job_apply_link ?? ""),
        description: String(j.job_description ?? "").slice(0, 2500),
        tags: [],
        is_verified: false,
        trust_score: TRUST_SCORES["4"],
        fetched_at: now.toISOString(),
        expires_at: new Date(now.getTime() + 30 * 86400000).toISOString(),
        raw_payload: j,
      }));
    } catch {
      return [];
    }
  },
};

export default jsearchAdapter;
