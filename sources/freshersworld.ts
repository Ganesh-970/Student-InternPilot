// Source #38: Freshersworld
// Status: unavailable (enabled: false)
// Reason: No public API; scraping disallowed by ToS.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const freshersworldAdapter: SourceAdapter = {
  meta: {
    id: "freshersworld",
    number: 38,
    name: "Freshersworld",
    tier: "2",
    tier_label: "Private Job Boards & Internship Platforms",
    url: "https://www.freshersworld.com",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["2"],
    method: "portal_stub",
    is_verified: false,
    trust_score: TRUST_SCORES["2"],
    credentials_env: [],
    reason: "No public API; scraping disallowed by ToS.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default freshersworldAdapter;
