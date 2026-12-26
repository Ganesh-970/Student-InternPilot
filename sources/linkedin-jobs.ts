// Source #40: LinkedIn Jobs
// Status: unavailable (enabled: false)
// Reason: Scraping strictly forbidden by LinkedIn ToS. Use licensed JSearch RapidAPI (#73).

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const linkedinJobsAdapter: SourceAdapter = {
  meta: {
    id: "linkedin-jobs",
    number: 40,
    name: "LinkedIn Jobs",
    tier: "2",
    tier_label: "Private Job Boards & Internship Platforms",
    url: "https://www.linkedin.com/jobs",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["2"],
    method: "portal_stub",
    is_verified: false,
    trust_score: TRUST_SCORES["2"],
    credentials_env: [],
    reason: "Scraping strictly forbidden by LinkedIn ToS. Use licensed JSearch RapidAPI (#73).",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default linkedinJobsAdapter;
