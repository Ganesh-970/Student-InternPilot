// Source #13: Ministry of Women and Child Development Internship
// Status: unavailable (enabled: false)
// Reason: Quarterly cohort portal with no public JSON API.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const wcdAdapter: SourceAdapter = {
  meta: {
    id: "wcd",
    number: 13,
    name: "Ministry of Women and Child Development Internship",
    tier: "1A",
    tier_label: "Central Government & Official Portals",
    url: "https://wcd.nic.in",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["1A"],
    method: "portal_stub",
    is_verified: true,
    trust_score: TRUST_SCORES["1A"],
    credentials_env: [],
    reason: "Quarterly cohort portal with no public JSON API.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default wcdAdapter;
