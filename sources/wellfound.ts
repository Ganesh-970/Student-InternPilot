// Source #50: Wellfound / AngelList Talent
// Status: unavailable (enabled: false)
// Reason: Auth-gated GraphQL & anti-bot protection; no public API.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const wellfoundAdapter: SourceAdapter = {
  meta: {
    id: "wellfound",
    number: 50,
    name: "Wellfound / AngelList Talent",
    tier: "2",
    tier_label: "Private Job Boards & Internship Platforms",
    url: "https://wellfound.com",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["2"],
    method: "portal_stub",
    is_verified: false,
    trust_score: TRUST_SCORES["2"],
    credentials_env: [],
    reason: "Auth-gated GraphQL & anti-bot protection; no public API.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default wellfoundAdapter;
