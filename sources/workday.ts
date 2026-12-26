// Source #56: Workday
// Status: unavailable (enabled: false)
// Reason: Requires per-tenant CXS endpoint discovery; broad scraping disabled by default.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const workdayAdapter: SourceAdapter = {
  meta: {
    id: "workday",
    number: 56,
    name: "Workday",
    tier: "3",
    tier_label: "Company Career Pages & ATS Platforms",
    url: "https://www.myworkdayjobs.com",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["3"],
    method: "portal_stub",
    is_verified: false,
    trust_score: TRUST_SCORES["3"],
    credentials_env: [],
    reason: "Requires per-tenant CXS endpoint discovery; broad scraping disabled by default.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default workdayAdapter;
