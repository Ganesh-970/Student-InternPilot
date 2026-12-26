// Source #11: Ministry of Corporate Affairs (MCA) Internship
// Status: unavailable (enabled: false)
// Reason: Government portal with no open JSON API. Official link exposed.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const mcaAdapter: SourceAdapter = {
  meta: {
    id: "mca",
    number: 11,
    name: "Ministry of Corporate Affairs (MCA) Internship",
    tier: "1A",
    tier_label: "Central Government & Official Portals",
    url: "https://www.mca.gov.in",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["1A"],
    method: "portal_stub",
    is_verified: true,
    trust_score: TRUST_SCORES["1A"],
    credentials_env: [],
    reason: "Government portal with no open JSON API. Official link exposed.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default mcaAdapter;
