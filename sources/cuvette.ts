// Source #52: Cuvette Tech
// Status: unavailable (enabled: false)
// Reason: Auth-gated student portal with no public API.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const cuvetteAdapter: SourceAdapter = {
  meta: {
    id: "cuvette",
    number: 52,
    name: "Cuvette Tech",
    tier: "2",
    tier_label: "Private Job Boards & Internship Platforms",
    url: "https://cuvette.tech",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["2"],
    method: "portal_stub",
    is_verified: false,
    trust_score: TRUST_SCORES["2"],
    credentials_env: [],
    reason: "Auth-gated student portal with no public API.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default cuvetteAdapter;
