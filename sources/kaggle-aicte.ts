// Source #74: Kaggle AICTE Government Internship Dataset
// Status: unavailable (enabled: false)
// Reason: Offline seeding/testing dataset only (is_verified: true). Place CSV at data/kaggle-aicte.csv and opt in to load.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const kaggleAicteAdapter: SourceAdapter = {
  meta: {
    id: "kaggle-aicte",
    number: 74,
    name: "Kaggle AICTE Government Internship Dataset",
    tier: "4",
    tier_label: "Ready-Made APIs, Scrapers & Datasets",
    url: "https://www.kaggle.com/datasets",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["4"],
    method: "dataset",
    is_verified: true,
    trust_score: TRUST_SCORES["4"],
    credentials_env: [],
    reason: "Offline seeding/testing dataset only (is_verified: true). Place CSV at data/kaggle-aicte.csv and opt in to load.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default kaggleAicteAdapter;
