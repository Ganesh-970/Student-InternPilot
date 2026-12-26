// Source #44: Instahyre
// Status: unavailable (enabled: false)
// Reason: Auth-gated platform; scraping disabled for ToS compliance.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const instahyreAdapter: SourceAdapter = {
  meta: {
    id: "instahyre",
    number: 44,
    name: "Instahyre",
    tier: "2",
    tier_label: "Private Job Boards & Internship Platforms",
    url: "https://www.instahyre.com",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["2"],
    method: "portal_stub",
    is_verified: false,
    trust_score: TRUST_SCORES["2"],
    credentials_env: [],
    reason: "Auth-gated platform; scraping disabled for ToS compliance.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default instahyreAdapter;
