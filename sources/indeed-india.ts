// Source #41: Indeed India
// Status: unavailable (enabled: false)
// Reason: Scraping forbidden by Indeed ToS. Use licensed JSearch RapidAPI (#73).

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const indeedIndiaAdapter: SourceAdapter = {
  meta: {
    id: "indeed-india",
    number: 41,
    name: "Indeed India",
    tier: "2",
    tier_label: "Private Job Boards & Internship Platforms",
    url: "https://in.indeed.com",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["2"],
    method: "portal_stub",
    is_verified: false,
    trust_score: TRUST_SCORES["2"],
    credentials_env: [],
    reason: "Scraping forbidden by Indeed ToS. Use licensed JSearch RapidAPI (#73).",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default indeedIndiaAdapter;
