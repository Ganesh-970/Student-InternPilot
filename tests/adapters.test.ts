import { describe, expect, it } from "vitest";
import { normalizeGreenhouseJobs } from "../workers/adapters/greenhouse";
import { normalizeLeverPostings } from "../workers/adapters/lever";
import { normalizeAshbyJobs } from "../workers/adapters/ashby";
import { normalizeSmartRecruitersPostings } from "../workers/adapters/smartrecruiters";
import { SEED_COMPANIES } from "@/lib/seed-data";

describe("Official ATS Adapters (fixture normalization + Zod validation)", () => {
  const ghCompany = SEED_COMPANIES.find((c) => c.ats_type === "greenhouse")!;
  const lvCompany = SEED_COMPANIES.find((c) => c.ats_type === "lever")!;
  const abCompany = SEED_COMPANIES.find((c) => c.ats_type === "ashby")!;

  it("normalizes Greenhouse fixture, excludes senior roles and scam postings", () => {
    const fixture = {
      jobs: [
        {
          id: 101,
          title: "Software Engineer Intern",
          absolute_url: "https://boards.greenhouse.io/stripe/jobs/101",
          location: { name: "San Francisco, CA" },
          content: "<p>Build distributed systems with Python, TypeScript, and SQL. $50 - $60 per hour. Nice to have: Docker.</p>",
          updated_at: "2026-12-20T12:00:00Z",
          departments: [{ name: "Engineering" }],
        },
        {
          id: 102,
          title: "Senior Staff Engineer",
          absolute_url: "https://boards.greenhouse.io/stripe/jobs/102",
          location: { name: "Remote" },
          content: "<p>You will mentor interns on the team.</p>",
        },
        {
          id: 103,
          title: "Web Intern Scam Test",
          absolute_url: "https://boards.greenhouse.io/stripe/jobs/103",
          location: { name: "Remote" },
          content: "<p>Requires a registration fee of $50 to apply.</p>",
        },
      ],
    };

    const res = normalizeGreenhouseJobs(fixture, ghCompany);
    expect(res.totalFetched).toBe(3);
    expect(res.scamRejected).toBe(1);
    expect(res.internships).toHaveLength(1);
    expect(res.internships[0].stipend_min).toBe(50);
    expect(res.internships[0].skills_required).toContain("TypeScript");
    expect(res.internships[0].skills_nice_to_have).toContain("Docker");
    expect(res.internships[0].source_url).toBe("https://boards.greenhouse.io/stripe/jobs/101");
  });

  it("normalizes Lever fixture", () => {
    const fixture = [
      {
        id: "lev-1",
        text: "Data Science Intern",
        hostedUrl: "https://jobs.lever.co/spotify/lev-1",
        applyUrl: "https://jobs.lever.co/spotify/lev-1/apply",
        descriptionPlain: "Work with SQL, Python, and A/B Testing on hybrid team. Stipend not listed.",
        workplaceType: "hybrid",
        createdAt: Date.now() - 2 * 86400000,
        categories: { location: "Stockholm, Sweden", team: "Personalization", commitment: "Intern" },
      },
    ];
    const res = normalizeLeverPostings(fixture, lvCompany);
    expect(res.internships).toHaveLength(1);
    expect(res.internships[0].work_mode).toBe("hybrid");
    expect(res.internships[0].paid).toBeNull();
    expect(res.internships[0].domain).toBe("Data Science & Analytics");
  });

  it("normalizes Ashby fixture with structured compensation & employmentType='Intern'", () => {
    const fixture = {
      jobs: [
        {
          id: "ash-1",
          title: "Applied AI Fellow",
          employmentType: "Intern",
          workplaceType: "Remote",
          isRemote: true,
          location: "Remote",
          descriptionPlain: "Build LLM RAG applications using Python and PyTorch. Duration: 12 weeks.",
          publishedAt: "2026-12-22T00:00:00Z",
          jobUrl: "https://jobs.ashbyhq.com/cohere/ash-1",
          applyUrl: "https://jobs.ashbyhq.com/cohere/ash-1/application",
          compensation: {
            summaryComponents: [
              { compensationType: "Salary", interval: "1 MONTH", currencyCode: "USD", minValue: 7000, maxValue: 8500 },
            ],
          },
        },
      ],
    };
    const res = normalizeAshbyJobs(fixture, abCompany);
    expect(res.internships).toHaveLength(1);
    expect(res.internships[0].paid).toBe(true);
    expect(res.internships[0].stipend_min).toBe(7000);
    expect(res.internships[0].stipend_period).toBe("monthly");
    expect(res.internships[0].work_mode).toBe("remote");
    expect(res.internships[0].duration).toBe("12 weeks");
  });

  it("normalizes SmartRecruiters stretch adapter fixture", () => {
    const fixture = {
      content: [
        {
          id: "sr-1",
          name: "Software Engineering Intern",
          releasedDate: "2026-12-20T00:00:00Z",
          typeOfEmployment: { label: "Internship" },
          department: { label: "Engineering" },
          location: { city: "Berlin", country: "Germany", remote: false },
        },
      ],
    };
    const res = normalizeSmartRecruitersPostings(fixture, {
      ...ghCompany,
      id: "co_sr",
      slug: "sr-demo",
      ats_type: "smartrecruiters",
    });
    expect(res.internships).toHaveLength(1);
    expect(res.internships[0].source).toBe("smartrecruiters");
    expect(res.internships[0].country).toBe("Germany");
  });
});
