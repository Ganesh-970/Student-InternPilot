// Source #10: NCST Internship
// Status: unavailable (enabled: false)
// Reason: PDF notification portal with no open JSON API.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const ncstAdapter: SourceAdapter = {
  meta: {
    id: "ncst",
    number: 10,
    name: "NCST Internship",
    tier: "1A",
    tier_label: "Central Government & Official Portals",
    url: "https://ncst.nic.in",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["1A"],
    method: "portal_stub",
    is_verified: true,
    trust_score: TRUST_SCORES["1A"],
    credentials_env: [],
    reason: "PDF notification portal with no open JSON API.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default ncstAdapter;
