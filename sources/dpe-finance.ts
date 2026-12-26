// Source #12: Ministry of Finance / DPE Internship
// Status: unavailable (enabled: false)
// Reason: Periodic ministry notice portal with no public API.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const dpeFinanceAdapter: SourceAdapter = {
  meta: {
    id: "dpe-finance",
    number: 12,
    name: "Ministry of Finance / DPE Internship",
    tier: "1A",
    tier_label: "Central Government & Official Portals",
    url: "https://dpe.gov.in",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["1A"],
    method: "portal_stub",
    is_verified: true,
    trust_score: TRUST_SCORES["1A"],
    credentials_env: [],
    reason: "Periodic ministry notice portal with no public API.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default dpeFinanceAdapter;
