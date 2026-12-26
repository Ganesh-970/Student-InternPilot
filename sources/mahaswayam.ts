// Source #28: Maharashtra Rojgar (MahaSwayam)
// Status: unavailable (enabled: false)
// Reason: State employment portal with no public JSON API.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const mahaswayamAdapter: SourceAdapter = {
  meta: {
    id: "mahaswayam",
    number: 28,
    name: "Maharashtra Rojgar (MahaSwayam)",
    tier: "1B",
    tier_label: "State-Level Government Portals",
    url: "https://rojgar.mahaswayam.gov.in",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["1B"],
    method: "portal_stub",
    is_verified: false,
    trust_score: TRUST_SCORES["1B"],
    credentials_env: [],
    reason: "State employment portal with no public JSON API.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default mahaswayamAdapter;
