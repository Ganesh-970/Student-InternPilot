// Source #59: Oracle Cloud Recruiting
// Status: unavailable (enabled: false)
// Reason: Requires per-tenant Oracle Fusion site ID & credentials.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const oracleCloudAdapter: SourceAdapter = {
  meta: {
    id: "oracle-cloud",
    number: 59,
    name: "Oracle Cloud Recruiting",
    tier: "3",
    tier_label: "Company Career Pages & ATS Platforms",
    url: "https://www.oracle.com/human-capital-management/recruiting/",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["3"],
    method: "portal_stub",
    is_verified: false,
    trust_score: TRUST_SCORES["3"],
    credentials_env: [],
    reason: "Requires per-tenant Oracle Fusion site ID & credentials.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default oracleCloudAdapter;
