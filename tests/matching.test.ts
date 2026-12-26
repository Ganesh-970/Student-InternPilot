import { describe, expect, it } from "vitest";
import { computeMatchesForUser, computeSingleMatch } from "@/lib/matching/engine";
import {
  detectScamRedFlags,
  extractCompensation,
  isInternshipRole,
  splitRequiredAndNiceSkills,
} from "@/lib/matching/skill-extractor";
import { computeAtsResumeScore, parseResumeWithRegex } from "@/lib/matching/resume-parser";
import { buildDemoSeedInternships } from "@/lib/seed-data";
import type { Profile, ResumeRecord } from "@/lib/types";
import { computeLocalTfIdfVector } from "@/lib/matching/embeddings";

function makeProfile(overrides: Partial<Profile>): Profile {
  const now = new Date().toISOString();
  return {
    user_id: "u1",
    email: "u1@test.edu",
    full_name: "Test Student",
    role: "user",
    college: "Test University",
    degree: "B.Tech",
    branch: "Computer Science",
    study_year: "3rd Year",
    grad_year: 2027,
    city: "San Francisco",
    country: "United States",
    work_mode_pref: "any",
    paid_only: false,
    min_stipend: null,
    domains: [],
    skills: [],
    availability_start: null,
    duration_months: 3,
    hours_per_week: 40,
    profile_completeness: 90,
    onboarding_completed: true,
    alert_prefs: { email_digest: true, in_app: true, deadline_days_before: 5 },
    streak_days: 1,
    last_active_date: now.slice(0, 10),
    first_apply_celebrated: false,
    theme_pref: "dark",
    created_at: now,
    updated_at: now,
    ...overrides,
  };
}

function makeResume(userId: string, rawText: string): ResumeRecord {
  const parsed = parseResumeWithRegex(rawText);
  const { score, tips } = computeAtsResumeScore(rawText, parsed);
  return {
    id: `res_${userId}`,
    user_id: userId,
    version: 1,
    file_name: "resume.pdf",
    file_url: null,
    raw_text: rawText,
    parsed_json: parsed,
    embedding: computeLocalTfIdfVector(rawText),
    ats_score: score,
    ats_tips: tips,
    parser_mode: "regex",
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

describe("Internship classifier & scam red-flag filter", () => {
  it("detects internships and rejects senior/manager roles", () => {
    expect(isInternshipRole("Software Engineering Intern", "")).toBe(true);
    expect(isInternshipRole("ML Co-op (Fall 2027)", "")).toBe(true);
    expect(isInternshipRole("Research Fellow", "Join us", "Intern")).toBe(true);
    expect(isInternshipRole("Senior Staff Software Engineer", "Will mentor interns")).toBe(false);
    expect(isInternshipRole("Intern Program Manager", "Lead our internship cohort")).toBe(false);
  });

  it("rejects scam red flags in job descriptions", () => {
    expect(detectScamRedFlags("Students must pay a registration fee of $20").length).toBeGreaterThan(0);
    expect(detectScamRedFlags("Please pay for training before placement").length).toBeGreaterThan(0);
    expect(detectScamRedFlags("Refundable security deposit required").length).toBeGreaterThan(0);
    expect(detectScamRedFlags("Paid $50/hr software engineering internship at Stripe")).toEqual([]);
  });

  it("extracts compensation honestly without inventing missing stipends", () => {
    const hourly = extractCompensation("Compensation: $45 - $55 per hour");
    expect(hourly).toEqual({ paid: true, min: 45, max: 55, currency: "USD", period: "hourly" });

    const unpaid = extractCompensation("This is an unpaid academic credit internship.");
    expect(unpaid.paid).toBe(false);

    const undisclosed = extractCompensation("Great mentorship and flexible hours.");
    expect(undisclosed).toEqual({ paid: null, min: null, max: null, currency: null, period: null });
  });

  it("splits required vs nice-to-have skills", () => {
    const res = splitRequiredAndNiceSkills(
      "Requirements: Python, SQL, REST APIs. Nice to have: Docker, Kubernetes."
    );
    expect(res.required).toContain("Python");
    expect(res.required).toContain("SQL");
    expect(res.niceToHave).toContain("Docker");
    expect(res.niceToHave).toContain("Kubernetes");
  });
});

describe("Explainable Matching Engine", () => {
  const internships = buildDemoSeedInternships();

  it("produces visibly different top picks for two different resumes", () => {
    const feProfile = makeProfile({
      user_id: "fe_user",
      domains: ["Frontend / Web", "Full Stack"],
      skills: ["React", "TypeScript", "JavaScript", "CSS", "HTML", "Next.js", "Tailwind CSS"],
    });
    const feResume = makeResume(
      "fe_user",
      `Riya FE
riya@uni.edu | github.com/riyafe
Skills: React, TypeScript, JavaScript, Next.js, CSS, HTML, Tailwind CSS, Design Systems, Accessibility
Projects: Design Editor | Built collaborative React canvas UI with 60fps rendering.`
    );

    const mlProfile = makeProfile({
      user_id: "ml_user",
      domains: ["AI / Machine Learning", "Research Science"],
      skills: ["Python", "PyTorch", "LLM", "NLP", "RAG", "CUDA"],
    });
    const mlResume = makeResume(
      "ml_user",
      `Kabir ML
kabir@uni.edu | github.com/kabirml
Skills: Python, PyTorch, LLM, NLP, RAG, CUDA, Distributed Systems, Computer Vision, Statistics
Projects: LLM Eval Harness | Benchmarked 4B parameter transformer models reducing latency by 32%.`
    );

    const feResult = computeMatchesForUser(feProfile, feResume, internships);
    const mlResult = computeMatchesForUser(mlProfile, mlResume, internships);

    const feTop3 = feResult.recommended.slice(0, 3).map((m) => m.internship_id);
    const mlTop3 = mlResult.recommended.slice(0, 3).map((m) => m.internship_id);

    expect(feTop3.length).toBeGreaterThan(0);
    expect(mlTop3.length).toBeGreaterThan(0);
    expect(feTop3[0]).not.toBe(mlTop3[0]);
  });

  it("hard-filters unpaid roles when paid_only=true and PhD-only roles for undergrads", () => {
    const paidUndergrad = makeProfile({
      paid_only: true,
      study_year: "3rd Year",
      domains: ["Developer Relations", "Research Science"],
      skills: ["TypeScript", "Next.js", "Python", "PyTorch", "LLM", "NLP"],
    });
    const unpaidRole = internships.find((i) => i.paid === false)!;
    const phdOnlyRole = internships.find(
      (i) => i.eligibility_years.length === 1 && i.eligibility_years[0] === "PhD"
    )!;

    const unpaidMatch = computeSingleMatch(paidUndergrad, null, unpaidRole);
    const phdMatch = computeSingleMatch(paidUndergrad, null, phdOnlyRole);

    expect(unpaidMatch.eligibility_passed).toBe(false);
    expect(unpaidMatch.chance_label).toBe("Long shot");
    expect(phdMatch.eligibility_passed).toBe(false);
    expect(phdMatch.score_0_to_5).toBeLessThan(3.0);
  });

  it("outputs score in [0, 5] with transparent component weights summing to 1.0", () => {
    const p = makeProfile({ skills: ["TypeScript", "Python", "SQL", "REST APIs"] });
    const m = computeSingleMatch(p, null, internships[0]);
    expect(m.score_0_to_5).toBeGreaterThanOrEqual(0);
    expect(m.score_0_to_5).toBeLessThanOrEqual(5);
    const w = m.components_json.weights;
    expect(w.semantic + w.skill_overlap + w.profile_fit + w.freshness).toBeCloseTo(1.0);
  });
});
