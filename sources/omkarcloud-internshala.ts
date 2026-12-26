// Source #71: omkarcloud/internshala-scraper (GitHub)
// Status: unavailable (enabled: false)
// Reason: External scraper repository; disabled by default for Internshala ToS compliance.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const omkarcloudInternshalaAdapter: SourceAdapter = {
  meta: {
    id: "omkarcloud-internshala",
    number: 71,
    name: "omkarcloud/internshala-scraper (GitHub)",
    tier: "4",
    tier_label: "Ready-Made APIs, Scrapers & Datasets",
    url: "https://github.com/omkarcloud/internshala-scraper",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["4"],
    method: "dataset",
    is_verified: false,
    trust_score: TRUST_SCORES["4"],
    credentials_env: [],
    reason: "External scraper repository; disabled by default for Internshala ToS compliance.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default omkarcloudInternshalaAdapter;
