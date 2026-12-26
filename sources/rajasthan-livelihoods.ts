// Source #30: Rajasthan Livelihoods
// Status: unavailable (enabled: false)
// Reason: State livelihood portal with no public JSON API.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const rajasthanLivelihoodsAdapter: SourceAdapter = {
  meta: {
    id: "rajasthan-livelihoods",
    number: 30,
    name: "Rajasthan Livelihoods",
    tier: "1B",
    tier_label: "State-Level Government Portals",
    url: "https://livelihoods.rajasthan.gov.in",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["1B"],
    method: "portal_stub",
    is_verified: false,
    trust_score: TRUST_SCORES["1B"],
    credentials_env: [],
    reason: "State livelihood portal with no public JSON API.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default rajasthanLivelihoodsAdapter;
