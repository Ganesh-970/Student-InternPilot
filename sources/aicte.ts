// Source #3: AICTE National Internship Portal
// Status: unavailable (enabled: false)
// Reason: No public REST API; portal requires browser session/CAPTCHA. Use Kaggle AICTE CSV (#74) for verified seeding.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const aicteAdapter: SourceAdapter = {
  meta: {
    id: "aicte",
    number: 3,
    name: "AICTE National Internship Portal",
    tier: "1A",
    tier_label: "Central Government & Official Portals",
    url: "https://internship.aicte-india.org",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["1A"],
    method: "portal_stub",
    is_verified: true,
    trust_score: TRUST_SCORES["1A"],
    credentials_env: [],
    reason: "No public REST API; portal requires browser session/CAPTCHA. Use Kaggle AICTE CSV (#74) for verified seeding.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default aicteAdapter;
