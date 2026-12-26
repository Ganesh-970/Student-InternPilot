// Source #8: Digital India Internship (MeitY)
// Status: unavailable (enabled: false)
// Reason: Seasonal PDF/notice-based government internship scheme with no JSON API.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const digitalIndiaAdapter: SourceAdapter = {
  meta: {
    id: "digital-india",
    number: 8,
    name: "Digital India Internship (MeitY)",
    tier: "1A",
    tier_label: "Central Government & Official Portals",
    url: "https://www.meity.gov.in",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["1A"],
    method: "portal_stub",
    is_verified: true,
    trust_score: TRUST_SCORES["1A"],
    credentials_env: [],
    reason: "Seasonal PDF/notice-based government internship scheme with no JSON API.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default digitalIndiaAdapter;
