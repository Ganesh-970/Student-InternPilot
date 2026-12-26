// Source #4: NATS (National Apprenticeship Training Scheme)
// Status: unavailable (enabled: false)
// Reason: No open JSON API; login-gated government portal. Official link exposed in /sources.

import { SCHEDULE_BY_TIER, TRUST_SCORES, type SourceAdapter } from "./schema";

export const natsAdapter: SourceAdapter = {
  meta: {
    id: "nats",
    number: 4,
    name: "NATS (National Apprenticeship Training Scheme)",
    tier: "1A",
    tier_label: "Central Government & Official Portals",
    url: "https://nats.education.gov.in",
    enabled: false,
    status: "unavailable",
    schedule: SCHEDULE_BY_TIER["1A"],
    method: "portal_stub",
    is_verified: true,
    trust_score: TRUST_SCORES["1A"],
    credentials_env: [],
    reason: "No open JSON API; login-gated government portal. Official link exposed in /sources.",
  },
  async fetch() {
    // Intentionally disabled — see reason above & compliance.md.
    return [];
  },
};

export default natsAdapter;
