// Source #61: SAP SuccessFactors
// Status: unavailable (enabled: false)
// Reason: Requires per-tenant OData API credentials.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const sapSuccessfactorsAdapter: SourceAdapter = {
  meta: {
    id: "sap-successfactors",
    number: 61,
    name: "SAP SuccessFactors",
    tier: "3",
    tier_label: "Company Career Pages & ATS Platforms",
    url: "https://www.sap.com/products/hcm/recruiting.html",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["3"],
    method: "portal_stub",
    is_verified: false,
    trust_score: TRUST_SCORES["3"],
    credentials_env: [],
    reason: "Requires per-tenant OData API credentials.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default sapSuccessfactorsAdapter;
