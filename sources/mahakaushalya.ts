// Source #27: Maharashtra (Mahakaushalya)
// Status: unavailable (enabled: false)
// Reason: State skill portal with no public JSON API.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const mahakaushalyaAdapter: SourceAdapter = {
  meta: {
    id: "mahakaushalya",
    number: 27,
    name: "Maharashtra (Mahakaushalya)",
    tier: "1B",
    tier_label: "State-Level Government Portals",
    url: "https://www.mahakaushalya.com",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["1B"],
    method: "portal_stub",
    is_verified: false,
    trust_score: TRUST_SCORES["1B"],
    credentials_env: [],
    reason: "State skill portal with no public JSON API.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default mahakaushalyaAdapter;
