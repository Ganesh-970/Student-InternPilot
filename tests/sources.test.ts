import { describe, expect, it } from "vitest";
import { ALL_SOURCE_ADAPTERS } from "../sources/registry";
import { deduplicateInternships } from "../sources/dedupe";
import type { UnifiedInternship } from "../sources/schema";

describe("74-Source Registry & Deduplication Engine", () => {
  it("registers all 74 unique sources numbered 1..74 with nothing dropped", () => {
    expect(ALL_SOURCE_ADAPTERS.length).toBe(74);
    const nums = ALL_SOURCE_ADAPTERS.map((a) => a.meta.number).sort((a, b) => a - b);
    expect(nums[0]).toBe(1);
    expect(nums[73]).toBe(74);
    expect(new Set(nums).size).toBe(74);
    expect(new Set(ALL_SOURCE_ADAPTERS.map((a) => a.meta.id)).size).toBe(74);
  });

  it("marks all 13 Tier 1A Central Government sources is_verified=true", () => {
    const tier1A = ALL_SOURCE_ADAPTERS.filter((a) => a.meta.tier === "1A");
    expect(tier1A.length).toBe(13);
    for (const s of tier1A) {
      expect(s.meta.is_verified).toBe(true);
    }
  });

  it("deduplicates fuzzy matches and keeps highest trust score while merging tags", () => {
    const base: UnifiedInternship = {
      id: "1",
      source: "internshala",
      source_url: "https://internshala.com/1",
      title: "Software Engineer Intern",
      company: "Paytm Pvt Ltd",
      company_logo: null,
      location_city: "Noida",
      location_state: "Delhi NCR",
      is_remote: false,
      stipend_min: 25000,
      stipend_max: 35000,
      duration_months: 6,
      start_date: null,
      posted_date: "2026-12-20",
      deadline: null,
      category: "tech",
      sector: "startup",
      eligibility: { years_of_study: [], branches: [], degrees: [] },
      apply_url: "https://internshala.com/1",
      description: "Short",
      tags: ["React"],
      is_verified: false,
      trust_score: 60,
      fetched_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 86400000).toISOString(),
      raw_payload: {},
    };
    const higherTrust: UnifiedInternship = {
      ...base,
      id: "2",
      source: "lever",
      source_url: "https://jobs.lever.co/paytm/2",
      title: "Software Engineering Intern",
      company: "Paytm",
      description: "Detailed verified company ATS description for backend/frontend internship.",
      tags: ["TypeScript", "SQL"],
      trust_score: 85,
      apply_url: "https://jobs.lever.co/paytm/2/apply",
    };

    const res = deduplicateInternships([base, higherTrust]);
    expect(res.items.length).toBe(1);
    expect(res.duplicatesRemoved).toBe(1);
    expect(res.items[0].source).toBe("lever");
    expect(res.items[0].tags).toEqual(expect.arrayContaining(["React", "TypeScript", "SQL"]));
    expect(res.items[0].description).toContain("Detailed verified");
  });
});
