// Source #42: Foundit (Monster India)
// Status: unavailable (enabled: false)
// Reason: No public API; scraping disallowed by ToS. Use licensed Apify (#66).

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const founditAdapter: SourceAdapter = {
  meta: {
    id: "foundit",
    number: 42,
    name: "Foundit (Monster India)",
    tier: "2",
    tier_label: "Private Job Boards & Internship Platforms",
    url: "https://www.foundit.in",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["2"],
    method: "portal_stub",
    is_verified: false,
    trust_score: TRUST_SCORES["2"],
    credentials_env: [],
    reason: "No public API; scraping disallowed by ToS. Use licensed Apify (#66).",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default founditAdapter;
