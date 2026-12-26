// Source #18: Haryana Skill Development Mission
// Status: unavailable (enabled: false)
// Reason: State skill portal with no public JSON API.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const hsdmHaryanaAdapter: SourceAdapter = {
  meta: {
    id: "hsdm-haryana",
    number: 18,
    name: "Haryana Skill Development Mission",
    tier: "1B",
    tier_label: "State-Level Government Portals",
    url: "https://hsdm.org.in",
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

export default hsdmHaryanaAdapter;
