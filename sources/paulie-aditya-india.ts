// Source #72: Paulie-Aditya/india-internships-and-fresher-jobs
// Status: unavailable (enabled: false)
// Reason: Community dataset adapter. Import reviewed JSON/CSV snapshot locally after verifying link freshness.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const paulieAdityaIndiaAdapter: SourceAdapter = {
  meta: {
    id: "paulie-aditya-india",
    number: 72,
    name: "Paulie-Aditya/india-internships-and-fresher-jobs",
    tier: "4",
    tier_label: "Ready-Made APIs, Scrapers & Datasets",
    url: "https://github.com/Paulie-Aditya/india-internships-and-fresher-jobs",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["4"],
    method: "dataset",
    is_verified: false,
    trust_score: TRUST_SCORES["4"],
    credentials_env: [],
    reason: "Community dataset adapter. Import reviewed JSON/CSV snapshot locally after verifying link freshness.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default paulieAdityaIndiaAdapter;
