// Source #45: Hirect
// Status: unavailable (enabled: false)
// Reason: Mobile-first platform with no open web API.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const hirectAdapter: SourceAdapter = {
  meta: {
    id: "hirect",
    number: 45,
    name: "Hirect",
    tier: "2",
    tier_label: "Private Job Boards & Internship Platforms",
    url: "https://hirect.in",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["2"],
    method: "portal_stub",
    is_verified: false,
    trust_score: TRUST_SCORES["2"],
    credentials_env: [],
    reason: "Mobile-first platform with no open web API.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default hirectAdapter;
