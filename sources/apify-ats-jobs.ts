// Source #67: Apify Actor — ATS Jobs API
// Status: unavailable (enabled: false)
// Reason: Opt-in licensed actor. Set APIFY_API_TOKEN & APIFY_ATS_ACTOR_ID in .env.local to activate.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const apifyAtsJobsAdapter: SourceAdapter = {
  meta: {
    id: "apify-ats-jobs",
    number: 67,
    name: "Apify Actor — ATS Jobs API",
    tier: "4",
    tier_label: "Ready-Made APIs, Scrapers & Datasets",
    url: "https://apify.com/store",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["4"],
    method: "licensed_api",
    is_verified: false,
    trust_score: TRUST_SCORES["4"],
    credentials_env: ["APIFY_API_TOKEN"],
    reason: "Opt-in licensed actor. Set APIFY_API_TOKEN & APIFY_ATS_ACTOR_ID in .env.local to activate.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default apifyAtsJobsAdapter;
