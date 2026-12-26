// Source #17: Odisha (ET & ET Odisha)
// Status: unavailable (enabled: false)
// Reason: State employment portal with no public JSON API.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const odishaEtetAdapter: SourceAdapter = {
  meta: {
    id: "odisha-etet",
    number: 17,
    name: "Odisha (ET & ET Odisha)",
    tier: "1B",
    tier_label: "State-Level Government Portals",
    url: "https://etetodisha.gov.in",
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

export default odishaEtetAdapter;
