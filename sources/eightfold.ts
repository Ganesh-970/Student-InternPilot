// Source #60: Eightfold
// Status: unavailable (enabled: false)
// Reason: Per-tenant enterprise portal with anti-bot protection.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const eightfoldAdapter: SourceAdapter = {
  meta: {
    id: "eightfold",
    number: 60,
    name: "Eightfold",
    tier: "3",
    tier_label: "Company Career Pages & ATS Platforms",
    url: "https://eightfold.ai",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["3"],
    method: "portal_stub",
    is_verified: false,
    trust_score: TRUST_SCORES["3"],
    credentials_env: [],
    reason: "Per-tenant enterprise portal with anti-bot protection.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default eightfoldAdapter;
