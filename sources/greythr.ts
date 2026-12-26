// Source #63: greytHR
// Status: unavailable (enabled: false)
// Reason: Per-tenant HR portal with no public job-board JSON API.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const greythrAdapter: SourceAdapter = {
  meta: {
    id: "greythr",
    number: 63,
    name: "greytHR",
    tier: "3",
    tier_label: "Company Career Pages & ATS Platforms",
    url: "https://www.greythr.com",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["3"],
    method: "portal_stub",
    is_verified: false,
    trust_score: TRUST_SCORES["3"],
    credentials_env: [],
    reason: "Per-tenant HR portal with no public job-board JSON API.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default greythrAdapter;
