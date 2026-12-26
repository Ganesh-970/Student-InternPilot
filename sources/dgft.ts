// Source #9: DGFT Internship
// Status: unavailable (enabled: false)
// Reason: Notice-based central ministry scheme with no public API.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const dgftAdapter: SourceAdapter = {
  meta: {
    id: "dgft",
    number: 9,
    name: "DGFT Internship",
    tier: "1A",
    tier_label: "Central Government & Official Portals",
    url: "https://www.dgft.gov.in",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["1A"],
    method: "portal_stub",
    is_verified: true,
    trust_score: TRUST_SCORES["1A"],
    credentials_env: [],
    reason: "Notice-based central ministry scheme with no public API.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default dgftAdapter;
