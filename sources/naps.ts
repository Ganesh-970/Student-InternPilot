// Source #5: NAPS / PM-NAPS (Apprenticeship India)
// Status: unavailable (enabled: false)
// Reason: Government portal behind dynamic frontend & rate limits with no public API key.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const napsAdapter: SourceAdapter = {
  meta: {
    id: "naps",
    number: 5,
    name: "NAPS / PM-NAPS (Apprenticeship India)",
    tier: "1A",
    tier_label: "Central Government & Official Portals",
    url: "https://www.apprenticeshipindia.gov.in",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["1A"],
    method: "portal_stub",
    is_verified: true,
    trust_score: TRUST_SCORES["1A"],
    credentials_env: [],
    reason: "Government portal behind dynamic frontend & rate limits with no public API key.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default napsAdapter;
