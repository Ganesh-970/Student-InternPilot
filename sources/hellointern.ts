// Source #34: HelloIntern
// Status: unavailable (enabled: false)
// Reason: No public API; scraping disabled for robots.txt/ToS compliance.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const hellointernAdapter: SourceAdapter = {
  meta: {
    id: "hellointern",
    number: 34,
    name: "HelloIntern",
    tier: "2",
    tier_label: "Private Job Boards & Internship Platforms",
    url: "https://hellointern.com",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["2"],
    method: "portal_stub",
    is_verified: false,
    trust_score: TRUST_SCORES["2"],
    credentials_env: [],
    reason: "No public API; scraping disabled for robots.txt/ToS compliance.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default hellointernAdapter;
