import { APP_CONFIG } from "../config";
import type {
  ChanceLabel,
  Internship,
  MatchComponents,
  MatchRecord,
  Profile,
  ResumeRecord,
} from "../types";
import { computeLocalTfIdfVector, computeTokenJaccard, cosineSimilarity } from "./embeddings";

export interface MatchComputationResult {
  matches: MatchRecord[];
  recommended: MatchRecord[];
  nearMisses: MatchRecord[];
  totalLiveCount: number;
}

function normalizeSkill(s: string): string {
  return s.trim().toLowerCase();
}

export function buildUserCorpus(profile: Partial<Profile>, resume?: ResumeRecord | null): string {
  const parts: string[] = [];
  if (profile.degree) parts.push(profile.degree);
  if (profile.branch) parts.push(profile.branch);
  if (profile.domains?.length) parts.push(profile.domains.join(" "));
  if (profile.skills?.length) parts.push(profile.skills.join(" "), profile.skills.join(" "));
  if (resume?.parsed_json) {
    const p = resume.parsed_json;
    if (p.summary) parts.push(p.summary);
    if (p.skills?.length) parts.push(p.skills.join(" "), p.skills.join(" "));
    if (p.projects?.length) {
      parts.push(
        p.projects
          .map((proj) => `${proj.name} ${proj.description ?? ""} ${(proj.tech ?? []).join(" ")}`)
          .join(" ")
      );
    }
    if (p.experience?.length) {
      parts.push(
        p.experience
          .map((exp) => `${exp.role} ${exp.company ?? ""} ${(exp.highlights ?? []).join(" ")}`)
          .join(" ")
      );
    }
    if (p.certifications?.length) parts.push(p.certifications.join(" "));
  }
  if (resume?.raw_text) parts.push(resume.raw_text.slice(0, 3500));
  return parts.join("\n").trim();
}

export function buildInternshipCorpus(internship: Internship): string {
  return [
    internship.title,
    internship.domain,
    internship.department ?? "",
    internship.skills_required.join(" "),
    internship.skills_required.join(" "),
    internship.skills_nice_to_have.join(" "),
    internship.description_text.slice(0, 3500),
  ]
    .filter(Boolean)
    .join("\n");
}

function checkEligibility(
  profile: Profile,
  internship: Internship
): { passed: boolean; hardFiltered: boolean; notes: string[]; fitBoost: number } {
  const notes: string[] = [];
  let passed = true;
  let hardFiltered = false;
  let fitBoost = 0;

  // 1. Paid-only hard filter
  if (profile.paid_only && internship.paid === false) {
    passed = false;
    hardFiltered = true;
    notes.push("Unpaid role (your profile requires Paid only)");
  } else if (profile.paid_only && profile.min_stipend && internship.stipend_max !== null) {
    if (internship.stipend_period === "monthly" && internship.stipend_max < profile.min_stipend) {
      passed = false;
      hardFiltered = true;
      notes.push(`Stipend below your minimum preference (${profile.min_stipend})`);
    } else {
      notes.push("Compensation meets your stipend preference");
    }
  } else if (internship.paid === true) {
    notes.push("Paid internship");
  } else if (internship.paid === false) {
    notes.push("Unpaid internship (included — paid-only is off)");
  } else {
    notes.push("Stipend not disclosed on official posting");
  }

  // 2. Study year / graduation eligibility
  if (profile.study_year && internship.eligibility_years.length > 0) {
    const yearMatch = internship.eligibility_years.some(
      (y) => y.toLowerCase() === profile.study_year.toLowerCase()
    );
    if (yearMatch) {
      notes.push(`Study year eligible (${profile.study_year})`);
      fitBoost += 25;
    } else {
      // PhD-only or mismatched year
      const isPhdOnly =
        internship.eligibility_years.length === 1 && internship.eligibility_years[0] === "PhD";
      if (isPhdOnly && profile.study_year !== "PhD") {
        passed = false;
        hardFiltered = true;
        notes.push(`Requires PhD students (you are ${profile.study_year})`);
      } else {
        passed = false;
        notes.push(`Targets ${internship.eligibility_years.join(", ")} (you are ${profile.study_year})`);
      }
    }
  } else {
    notes.push("Open study year eligibility");
    fitBoost += 15;
  }

  // 3. Work mode preference
  if (profile.work_mode_pref && profile.work_mode_pref !== "any") {
    if (internship.work_mode === profile.work_mode_pref) {
      notes.push(`Matches preferred work mode (${profile.work_mode_pref})`);
      fitBoost += 20;
    } else if (internship.work_mode === "remote") {
      notes.push("Remote role (flexible location)");
      fitBoost += 12;
    } else {
      notes.push(`Work mode is ${internship.work_mode} (preferred: ${profile.work_mode_pref})`);
    }
  } else {
    notes.push(`Work mode: ${internship.work_mode} (matches Any)`);
    fitBoost += 12;
  }

  // 4. Location / country match
  if (profile.country) {
    const countryLow = profile.country.toLowerCase();
    const roleCountry = internship.country.toLowerCase();
    const roleLoc = internship.location.toLowerCase();
    if (
      internship.work_mode === "remote" ||
      roleCountry.includes("global") ||
      roleCountry.includes(countryLow) ||
      roleLoc.includes(countryLow) ||
      (profile.city && roleLoc.includes(profile.city.toLowerCase()))
    ) {
      notes.push(`Location compatible (${internship.location || internship.country})`);
      fitBoost += 15;
    } else {
      notes.push(`Location: ${internship.location} (outside ${profile.country})`);
    }
  }

  // 5. Deadline sanity check
  if (internship.deadline) {
    const daysLeft = Math.ceil((new Date(internship.deadline).getTime() - Date.now()) / 86400000);
    if (daysLeft < 0) {
      passed = false;
      hardFiltered = true;
      notes.push("Application deadline has passed");
    } else if (daysLeft <= 5) {
      notes.push(`Urgent deadline in ${daysLeft} day${daysLeft === 1 ? "" : "s"}`);
    } else {
      notes.push(`Deadline in ${daysLeft} days`);
    }
  }

  return { passed, hardFiltered, notes, fitBoost };
}

function computeFreshnessScore(internship: Internship): number {
  let score = 70;
  if (internship.posted_at) {
    const ageDays = Math.max(0, (Date.now() - new Date(internship.posted_at).getTime()) / 86400000);
    if (ageDays <= 3) score = 100;
    else if (ageDays <= 7) score = 92;
    else if (ageDays <= 14) score = 84;
    else if (ageDays <= 30) score = 72;
    else if (ageDays <= 60) score = 55;
    else score = 38;
  }

  if (internship.deadline) {
    const daysLeft = Math.ceil((new Date(internship.deadline).getTime() - Date.now()) / 86400000);
    if (daysLeft < 0) return 0;
    if (daysLeft <= 2) score -= 25;
    else if (daysLeft <= 5) score -= 10;
    else if (daysLeft >= 10) score = Math.min(100, score + 6);
  }
  return Math.max(0, Math.min(100, score));
}

function deriveChanceLabel(
  score0to5: number,
  eligibilityPassed: boolean,
  internship: Internship
): ChanceLabel {
  if (!eligibilityPassed) return "Long shot";
  // Slightly adjust for ultra-competitive high-stipend roles
  const highComp =
    (internship.stipend_period === "hourly" && (internship.stipend_min ?? 0) >= 60) ||
    (internship.stipend_period === "monthly" && (internship.stipend_min ?? 0) >= 9000);

  if (score0to5 >= (highComp ? 4.3 : 4.0)) return "Strong fit";
  if (score0to5 >= (highComp ? 3.5 : 3.2)) return "Good fit";
  if (score0to5 >= 2.5) return "Fair";
  return "Long shot";
}

export function computeSingleMatch(
  profile: Profile,
  resume: ResumeRecord | null,
  internship: Internship,
  userCorpus?: string,
  userVector?: number[]
): MatchRecord {
  const corpus = userCorpus ?? buildUserCorpus(profile, resume);
  const uVec =
    userVector ??
    (resume?.embedding?.length ? resume.embedding : computeLocalTfIdfVector(corpus));
  const iCorpus = buildInternshipCorpus(internship);
  const iVec =
    internship.embedding?.length && internship.embedding.length === uVec.length
      ? internship.embedding
      : computeLocalTfIdfVector(iCorpus, uVec.length || 192);

  // 1. Semantic Similarity (45%)
  const rawCosine = cosineSimilarity(uVec, iVec);
  const jaccard = computeTokenJaccard(corpus, iCorpus);
  // Calibrate sparse cosine + lexical overlap onto an intuitive 0-100 scale
  const semantic = Math.round(
    Math.min(100, Math.max(0, (rawCosine * 0.72 + jaccard * 0.28) * 165))
  );

  // 2. Skill Overlap (30%) — required counts 1.0, nice-to-have counts 0.5
  const userSkillsMap = new Map<string, string>();
  for (const s of [...(profile.skills ?? []), ...(resume?.parsed_json?.skills ?? [])]) {
    if (s.trim()) userSkillsMap.set(normalizeSkill(s), s.trim());
  }
  const resumeTextLow = (resume?.raw_text ?? "").toLowerCase();

  const hasSkill = (skill: string): boolean => {
    const key = normalizeSkill(skill);
    if (userSkillsMap.has(key)) return true;
    if (key.length >= 3 && resumeTextLow.includes(key)) return true;
    return false;
  };

  const required = internship.skills_required.length
    ? internship.skills_required
    : internship.skills_extracted;
  const nice = internship.skills_nice_to_have;

  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];
  let weightedEarned = 0;
  let weightedTotal = 0;
  let reqMatched = 0;
  let niceMatched = 0;

  for (const skill of required) {
    weightedTotal += 1;
    if (hasSkill(skill)) {
      weightedEarned += 1;
      reqMatched += 1;
      matchedSkills.push(skill);
    } else {
      missingSkills.push(skill);
    }
  }
  for (const skill of nice) {
    if (required.some((r) => normalizeSkill(r) === normalizeSkill(skill))) continue;
    weightedTotal += 0.5;
    if (hasSkill(skill)) {
      weightedEarned += 0.5;
      niceMatched += 1;
      matchedSkills.push(skill);
    } else {
      missingSkills.push(skill);
    }
  }

  const skillOverlap =
    weightedTotal > 0 ? Math.round((weightedEarned / weightedTotal) * 100) : Math.round(semantic * 0.85);

  // 3. Profile Fit (15%)
  const eligibility = checkEligibility(profile, internship);
  let domainFit = 0;
  if (profile.domains?.length) {
    const roleDomain = internship.domain.toLowerCase();
    const roleTitle = internship.title.toLowerCase();
    const exactDomain = profile.domains.some((d) => d.toLowerCase() === roleDomain);
    const partialDomain = profile.domains.some((d) => {
      const firstWord = d.toLowerCase().split(/[\s/]+/)[0];
      return firstWord.length > 2 && (roleDomain.includes(firstWord) || roleTitle.includes(firstWord));
    });
    if (exactDomain) domainFit = 40;
    else if (partialDomain) domainFit = 26;
  } else {
    domainFit = 20;
  }

  // Projects relevance bonus
  let projectFit = 0;
  if (resume?.parsed_json?.projects?.length) {
    const projText = resume.parsed_json.projects
      .map((p) => `${p.name} ${p.description ?? ""} ${(p.tech ?? []).join(" ")}`)
      .join(" ")
      .toLowerCase();
    const matchingProjSkills = required.filter((s) => projText.includes(normalizeSkill(s))).length;
    projectFit = Math.min(18, matchingProjSkills * 6);
  }

  const profileFit = Math.min(100, Math.max(0, domainFit + eligibility.fitBoost + projectFit));

  // 4. Freshness (10%)
  const freshness = computeFreshnessScore(internship);

  // Weighted total (0-100)
  let rawScore =
    semantic * 0.45 +
    skillOverlap * 0.3 +
    profileFit * 0.15 +
    freshness * 0.1;

  // Hard filter penalty so ineligible roles never appear in top recommended picks
  if (eligibility.hardFiltered) {
    rawScore = Math.min(rawScore * 0.45, 42);
  } else if (!eligibility.passed) {
    rawScore = Math.min(rawScore * 0.85, 58);
  }

  rawScore = Number(Math.max(0, Math.min(100, rawScore)).toFixed(2));
  const score0to5 = Number(Math.max(0, Math.min(5, (rawScore / 100) * 5)).toFixed(1));
  const chanceLabel = deriveChanceLabel(score0to5, eligibility.passed, internship);

  let nearMissReason: string | null = null;
  if (score0to5 < APP_CONFIG.MATCH_CUTOFF_SCORE && score0to5 >= 1.8) {
    if (!eligibility.passed && eligibility.notes[0]) {
      nearMissReason = eligibility.notes.find((n) => /requires|below|unpaid|targets|deadline/i.test(n)) ?? eligibility.notes[0];
    } else if (missingSkills.length > 0) {
      nearMissReason = `Missing: ${missingSkills.slice(0, 3).join(", ")}`;
    } else {
      nearMissReason = `Slightly below domain/keyword cutoff (${score0to5.toFixed(1)}/5)`;
    }
  }

  const components: MatchComponents = {
    semantic,
    skill_overlap: skillOverlap,
    profile_fit: profileFit,
    freshness,
    required_matched: reqMatched,
    required_total: required.length,
    nice_matched: niceMatched,
    nice_total: nice.length,
    weights: { semantic: 0.45, skill_overlap: 0.3, profile_fit: 0.15, freshness: 0.1 },
  };

  return {
    id: `match_${profile.user_id}_${internship.id}`,
    user_id: profile.user_id,
    internship_id: internship.id,
    score_0_to_5: score0to5,
    raw_score_0_to_100: rawScore,
    components_json: components,
    matched_skills: Array.from(new Set(matchedSkills)),
    missing_skills: Array.from(new Set(missingSkills)),
    eligibility_passed: eligibility.passed,
    eligibility_notes: eligibility.notes,
    chance_label: chanceLabel,
    near_miss_reason: nearMissReason,
    computed_at: new Date().toISOString(),
  };
}

export function computeMatchesForUser(
  profile: Profile,
  resume: ResumeRecord | null,
  internships: Internship[]
): MatchComputationResult {
  const live = internships.filter((i) => i.status === "live");
  const corpus = buildUserCorpus(profile, resume);
  const userVector =
    resume?.embedding?.length ? resume.embedding : computeLocalTfIdfVector(corpus);

  const matches = live
    .map((i) => computeSingleMatch(profile, resume, i, corpus, userVector))
    .sort((a, b) => b.score_0_to_5 - a.score_0_to_5 || b.raw_score_0_to_100 - a.raw_score_0_to_100);

  const recommended = matches
    .filter((m) => m.eligibility_passed && m.score_0_to_5 >= APP_CONFIG.MATCH_CUTOFF_SCORE)
    .slice(0, APP_CONFIG.RECOMMENDED_CAP);

  const nearMisses = matches
    .filter((m) => !recommended.some((r) => r.internship_id === m.internship_id))
    .filter((m) => m.score_0_to_5 < APP_CONFIG.MATCH_CUTOFF_SCORE && m.score_0_to_5 >= 1.8)
    .slice(0, APP_CONFIG.NEAR_MISS_COUNT);

  return {
    matches,
    recommended,
    nearMisses,
    totalLiveCount: live.length,
  };
}
