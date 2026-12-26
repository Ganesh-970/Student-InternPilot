// Source #31: Internshala
// Status: unavailable (enabled: false)
// Reason: Automated scraping disallowed by robots.txt/ToS. Use licensed Apify Internshala adapter (#68) with APIFY_API_TOKEN.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const internshalaAdapter: SourceAdapter = {
  meta: {
    id: "internshala",
    number: 31,
    name: "Internshala",
    tier: "2",
    tier_label: "Private Job Boards & Internship Platforms",
    url: "https://internshala.com",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["2"],
    method: "portal_stub",
    is_verified: false,
    trust_score: TRUST_SCORES["2"],
    credentials_env: [],
    reason: "Automated scraping disallowed by robots.txt/ToS. Use licensed Apify Internshala adapter (#68) with APIFY_API_TOKEN.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default internshalaAdapter;
