// Source #21: Assam Skill Development (EGM)
// Status: unavailable (enabled: false)
// Reason: State employment portal with no public JSON API.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const assamEgmAdapter: SourceAdapter = {
  meta: {
    id: "assam-egm",
    number: 21,
    name: "Assam Skill Development (EGM)",
    tier: "1B",
    tier_label: "State-Level Government Portals",
    url: "https://egm.assam.gov.in",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["1B"],
    method: "portal_stub",
    is_verified: false,
    trust_score: TRUST_SCORES["1B"],
    credentials_env: [],
    reason: "State employment portal with no public JSON API.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default assamEgmAdapter;
