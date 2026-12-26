// Source #43: CutShort
// Status: unavailable (enabled: false)
// Reason: Auth-gated SaaS platform; scraping disabled for ToS compliance.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const cutshortAdapter: SourceAdapter = {
  meta: {
    id: "cutshort",
    number: 43,
    name: "CutShort",
    tier: "2",
    tier_label: "Private Job Boards & Internship Platforms",
    url: "https://cutshort.io",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["2"],
    method: "portal_stub",
    is_verified: false,
    trust_score: TRUST_SCORES["2"],
    credentials_env: [],
    reason: "Auth-gated SaaS platform; scraping disabled for ToS compliance.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default cutshortAdapter;
