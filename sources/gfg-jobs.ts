// Source #53: GeeksforGeeks Jobs
// Status: unavailable (enabled: false)
// Reason: No public JSON API; scraping disabled for robots.txt/ToS compliance.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const gfgJobsAdapter: SourceAdapter = {
  meta: {
    id: "gfg-jobs",
    number: 53,
    name: "GeeksforGeeks Jobs",
    tier: "2",
    tier_label: "Private Job Boards & Internship Platforms",
    url: "https://www.geeksforgeeks.org/jobs",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["2"],
    method: "portal_stub",
    is_verified: false,
    trust_score: TRUST_SCORES["2"],
    credentials_env: [],
    reason: "No public JSON API; scraping disabled for robots.txt/ToS compliance.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default gfgJobsAdapter;
