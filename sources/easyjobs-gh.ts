// Source #69: EasyJobs (GitHub)
// Status: unavailable (enabled: false)
// Reason: External open-source repository; run independently after verifying target site ToS.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const easyjobsGhAdapter: SourceAdapter = {
  meta: {
    id: "easyjobs-gh",
    number: 69,
    name: "EasyJobs (GitHub)",
    tier: "4",
    tier_label: "Ready-Made APIs, Scrapers & Datasets",
    url: "https://github.com/topics/job-aggregator",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["4"],
    method: "dataset",
    is_verified: false,
    trust_score: TRUST_SCORES["4"],
    credentials_env: [],
    reason: "External open-source repository; run independently after verifying target site ToS.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default easyjobsGhAdapter;
