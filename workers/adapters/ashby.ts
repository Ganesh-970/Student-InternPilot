import { z } from "zod";
import type { Company, Internship } from "../../src/lib/types";
import { sanitizeHtml } from "../../src/lib/utils";
import {
  detectScamRedFlags,
  extractCompensation,
  extractDeadline,
  extractDuration,
  extractEligibilityYears,
  htmlToPlainText,
  inferCountry,
  inferDomain,
  inferWorkMode,
  isInternshipRole,
  splitRequiredAndNiceSkills,
} from "../../src/lib/matching/skill-extractor";
import { computeLocalTfIdfVector } from "../../src/lib/matching/embeddings";
import { buildInternshipCorpus } from "../../src/lib/matching/engine";
import { politeFetchJson } from "../http";
import type { AdapterResult } from "./greenhouse";

export const AshbyJobSchema = z.object({
  id: z.string(),
  title: z.string(),
  department: z.string().optional().nullable(),
  location: z.string().optional().nullable(),
  employmentType: z.string().optional().nullable(),
  workplaceType: z.string().optional().nullable(),
  isRemote: z.boolean().optional().nullable(),
  descriptionHtml: z.string().optional().nullable(),
  descriptionPlain: z.string().optional().nullable(),
  publishedAt: z.string().optional().nullable(),
  jobUrl: z.string().url(),
  applyUrl: z.string().url().optional(),
  compensation: z
    .object({
      compensationTierSummary: z.string().optional().nullable(),
      summaryComponents: z
        .array(
          z.object({
            compensationType: z.string().optional().nullable(),
            interval: z.string().optional().nullable(),
            currencyCode: z.string().optional().nullable(),
            minValue: z.number().optional().nullable(),
            maxValue: z.number().optional().nullable(),
          })
        )
        .optional()
        .nullable(),
    })
    .optional()
    .nullable(),
});

export const AshbyResponseSchema = z.object({
  jobs: z.array(AshbyJobSchema),
});

export function normalizeAshbyJobs(raw: unknown, company: Company): AdapterResult {
  const parsed = AshbyResponseSchema.parse(raw);
  const now = new Date().toISOString();
  const internships: Internship[] = [];
  let scamRejected = 0;

  for (const job of parsed.jobs) {
    const plain = job.descriptionPlain?.trim() || htmlToPlainText(job.descriptionHtml ?? "");
    const empType = job.employmentType ?? null;
    if (!isInternshipRole(job.title, plain, empType)) continue;

    if (detectScamRedFlags(`${job.title}\n${plain}`).length > 0) {
      scamRejected++;
      continue;
    }

    const location = job.location?.trim() || (job.isRemote ? "Remote" : "Unspecified");
    const skills = splitRequiredAndNiceSkills(plain);
    const descComp = extractCompensation(plain);

    // Prefer structured Ashby compensation API data if present
    let paid = descComp.paid;
    let min = descComp.min;
    let max = descComp.max;
    let currency = descComp.currency;
    let period = descComp.period;

    const salaryComp = job.compensation?.summaryComponents?.find(
      (c) => c.minValue || c.maxValue
    );
    if (salaryComp) {
      paid = true;
      min = salaryComp.minValue ?? salaryComp.maxValue ?? null;
      max = salaryComp.maxValue ?? salaryComp.minValue ?? null;
      currency = salaryComp.currencyCode || "USD";
      const iv = (salaryComp.interval || "").toLowerCase();
      period = iv.includes("hour")
        ? "hourly"
        : iv.includes("month")
        ? "monthly"
        : iv.includes("year")
        ? "yearly"
        : period;
    } else if (job.compensation?.compensationTierSummary) {
      const tierComp = extractCompensation(job.compensation.compensationTierSummary);
      if (tierComp.paid !== null) {
        paid = tierComp.paid;
        min = tierComp.min ?? min;
        max = tierComp.max ?? max;
        currency = tierComp.currency ?? currency;
        period = tierComp.period ?? period;
      }
    }

    const modeHint = job.isRemote ? "remote" : job.workplaceType;

    const item: Internship = {
      id: `ab_${company.slug}_${job.id}`,
      company_id: company.id,
      company_name: company.name,
      company_slug: company.slug,
      company_domain: company.official_domain,
      company_logo_url: company.logo_url,
      source: "ashby",
      external_id: job.id,
      title: job.title.trim(),
      department: job.department ?? null,
      description_text: plain,
      description_html: sanitizeHtml(job.descriptionHtml || `<p>${plain.replace(/\n/g, "<br/>")}</p>`),
      skills_required: skills.required,
      skills_nice_to_have: skills.niceToHave,
      skills_extracted: skills.all,
      domain: inferDomain(job.title, plain, job.department),
      location,
      country: inferCountry(location),
      work_mode: inferWorkMode(location, plain, modeHint),
      paid,
      stipend_min: min,
      stipend_max: max,
      stipend_currency: currency,
      stipend_period: period,
      duration: extractDuration(plain),
      eligibility_years: extractEligibilityYears(plain),
      deadline: extractDeadline(plain),
      posted_at: job.publishedAt ?? now,
      source_url: job.jobUrl,
      apply_url: job.applyUrl || job.jobUrl,
      status: "live",
      consecutive_misses: 0,
      is_demo_seed: false,
      first_seen: now,
      last_seen: now,
      embedding: [],
    };
    item.embedding = computeLocalTfIdfVector(buildInternshipCorpus(item));
    internships.push(item);
  }

  return { internships, totalFetched: parsed.jobs.length, scamRejected };
}

export async function fetchAshbyCompany(company: Company): Promise<AdapterResult> {
  const url = `https://api.ashbyhq.com/posting-api/job-board/${encodeURIComponent(company.board_token)}?includeCompensation=true`;
  const raw = await politeFetchJson<unknown>(url);
  return normalizeAshbyJobs(raw, company);
}
