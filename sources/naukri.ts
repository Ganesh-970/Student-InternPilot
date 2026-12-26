// Source #39: Naukri
// Status: unavailable (enabled: false)
// Reason: Scraping strictly forbidden by ToS & anti-bot WAF. Use licensed Apify (#66) or official partner API.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const naukriAdapter: SourceAdapter = {
  meta: {
    id: "naukri",
    number: 39,
    name: "Naukri",
    tier: "2",
    tier_label: "Private Job Boards & Internship Platforms",
    url: "https://www.naukri.com",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["2"],
    method: "portal_stub",
    is_verified: false,
    trust_score: TRUST_SCORES["2"],
    credentials_env: [],
    reason: "Scraping strictly forbidden by ToS & anti-bot WAF. Use licensed Apify (#66) or official partner API.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default naukriAdapter;
