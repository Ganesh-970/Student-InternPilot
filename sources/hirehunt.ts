// Source #65: HireHunt (Python package)
// Status: unavailable (enabled: false)
// Reason: External Python package; disabled in Node runtime & subject to upstream board ToS.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const hirehuntAdapter: SourceAdapter = {
  meta: {
    id: "hirehunt",
    number: 65,
    name: "HireHunt (Python package)",
    tier: "4",
    tier_label: "Ready-Made APIs, Scrapers & Datasets",
    url: "https://pypi.org/project/hirehunt/",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["4"],
    method: "dataset",
    is_verified: false,
    trust_score: TRUST_SCORES["4"],
    credentials_env: [],
    reason: "External Python package; disabled in Node runtime & subject to upstream board ToS.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default hirehuntAdapter;
