// Source #6: NITI Aayog Internship
// Status: unavailable (enabled: false)
// Reason: Monthly cohort form portal with no public API feed. Marked is_verified: true.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const nitiAayogAdapter: SourceAdapter = {
  meta: {
    id: "niti-aayog",
    number: 6,
    name: "NITI Aayog Internship",
    tier: "1A",
    tier_label: "Central Government & Official Portals",
    url: "https://www.niti.gov.in/internship",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["1A"],
    method: "portal_stub",
    is_verified: true,
    trust_score: TRUST_SCORES["1A"],
    credentials_env: [],
    reason: "Monthly cohort form portal with no public API feed. Marked is_verified: true.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default nitiAayogAdapter;
