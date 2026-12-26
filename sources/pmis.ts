// Source #2: PM Internship Scheme (PMIS)
// Status: unavailable (enabled: false)
// Reason: Auth-gated government portal with no open JSON API. Reserved for official partner feed or manual import (is_verified: true).

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const pmisAdapter: SourceAdapter = {
  meta: {
    id: "pmis",
    number: 2,
    name: "PM Internship Scheme (PMIS)",
    tier: "1A",
    tier_label: "Central Government & Official Portals",
    url: "https://pminternship.mca.gov.in",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["1A"],
    method: "portal_stub",
    is_verified: true,
    trust_score: TRUST_SCORES["1A"],
    credentials_env: [],
    reason: "Auth-gated government portal with no open JSON API. Reserved for official partner feed or manual import (is_verified: true).",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default pmisAdapter;
