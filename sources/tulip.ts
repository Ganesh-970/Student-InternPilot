// Source #7: TULIP (Urban Learning Internship Program)
// Status: unavailable (enabled: false)
// Reason: Program migrated under AICTE/Smart Cities portal with no public JSON endpoint.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const tulipAdapter: SourceAdapter = {
  meta: {
    id: "tulip",
    number: 7,
    name: "TULIP (Urban Learning Internship Program)",
    tier: "1A",
    tier_label: "Central Government & Official Portals",
    url: "https://smartcities.gov.in",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["1A"],
    method: "portal_stub",
    is_verified: true,
    trust_score: TRUST_SCORES["1A"],
    credentials_env: [],
    reason: "Program migrated under AICTE/Smart Cities portal with no public JSON endpoint.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default tulipAdapter;
