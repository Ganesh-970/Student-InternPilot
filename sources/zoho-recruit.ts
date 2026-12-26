// Source #64: Zoho Recruit
// Status: unavailable (enabled: false)
// Reason: Requires company-specific Zoho Recruit OAuth API token.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const zohoRecruitAdapter: SourceAdapter = {
  meta: {
    id: "zoho-recruit",
    number: 64,
    name: "Zoho Recruit",
    tier: "3",
    tier_label: "Company Career Pages & ATS Platforms",
    url: "https://www.zoho.com/recruit/",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["3"],
    method: "portal_stub",
    is_verified: false,
    trust_score: TRUST_SCORES["3"],
    credentials_env: [],
    reason: "Requires company-specific Zoho Recruit OAuth API token.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default zohoRecruitAdapter;
