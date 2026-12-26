// Source #62: Keka
// Status: unavailable (enabled: false)
// Reason: Per-tenant HR portal with no global public job index API.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const kekaAdapter: SourceAdapter = {
  meta: {
    id: "keka",
    number: 62,
    name: "Keka",
    tier: "3",
    tier_label: "Company Career Pages & ATS Platforms",
    url: "https://www.keka.com",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["3"],
    method: "portal_stub",
    is_verified: false,
    trust_score: TRUST_SCORES["3"],
    credentials_env: [],
    reason: "Per-tenant HR portal with no global public job index API.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default kekaAdapter;
