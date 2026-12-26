// Source #1: National Career Service (NCS)
// Status: unavailable (enabled: false)
// Reason: No public JSON API; automated scraping blocked. Marked is_verified: true for official portal/CSV imports.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const ncsAdapter: SourceAdapter = {
  meta: {
    id: "ncs",
    number: 1,
    name: "National Career Service (NCS)",
    tier: "1A",
    tier_label: "Central Government & Official Portals",
    url: "https://www.ncs.gov.in",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["1A"],
    method: "portal_stub",
    is_verified: true,
    trust_score: TRUST_SCORES["1A"],
    credentials_env: [],
    reason: "No public JSON API; automated scraping blocked. Marked is_verified: true for official portal/CSV imports.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default ncsAdapter;
