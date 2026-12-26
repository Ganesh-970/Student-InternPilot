// Source #51: Youth4work
// Status: unavailable (enabled: false)
// Reason: No public API; scraping disabled for ToS compliance.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const youth4workAdapter: SourceAdapter = {
  meta: {
    id: "youth4work",
    number: 51,
    name: "Youth4work",
    tier: "2",
    tier_label: "Private Job Boards & Internship Platforms",
    url: "https://www.youth4work.com",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["2"],
    method: "portal_stub",
    is_verified: false,
    trust_score: TRUST_SCORES["2"],
    credentials_env: [],
    reason: "No public API; scraping disabled for ToS compliance.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default youth4workAdapter;
