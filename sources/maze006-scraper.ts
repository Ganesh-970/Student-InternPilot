// Source #70: Maze006/webscraper-project (GitHub)
// Status: unavailable (enabled: false)
// Reason: External scraper project; disabled by default for ToS/robots.txt compliance.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const maze006ScraperAdapter: SourceAdapter = {
  meta: {
    id: "maze006-scraper",
    number: 70,
    name: "Maze006/webscraper-project (GitHub)",
    tier: "4",
    tier_label: "Ready-Made APIs, Scrapers & Datasets",
    url: "https://github.com/Maze006/webscraper-project",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["4"],
    method: "dataset",
    is_verified: false,
    trust_score: TRUST_SCORES["4"],
    credentials_env: [],
    reason: "External scraper project; disabled by default for ToS/robots.txt compliance.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default maze006ScraperAdapter;
