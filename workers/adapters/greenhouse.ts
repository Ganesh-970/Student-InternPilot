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

export const GreenhouseJobSchema = z.object({
  id: z.union([z.number(), z.string()]),
  title: z.string(),
  absolute_url: z.string().url().optional(),
  location: z.object({ name: z.string().optional().nullable() }).optional().nullable(),
  content: z.string().optional().nullable(),
  updated_at: z.string().optional().nullable(),
  departments: z.array(z.object({ name: z.string() })).optional().nullable(),
});

export const GreenhouseResponseSchema = z.object({
  jobs: z.array(GreenhouseJobSchema),
});

export const GreenhouseDetailSchema = z.object({
  id: z.union([z.number(), z.string()]),
  application_deadline: z.string().optional().nullable(),
  pay_input_ranges: z
    .array(
      z.object({
        min_cents: z.number().optional().nullable(),
        max_cents: z.number().optional().nullable(),
        currency_type: z.string().optional().nullable(),
        title: z.string().optional().nullable(),
      })
    )
    .optional()
    .nullable(),
});

export interface AdapterResult {
  internships: Internship[];
  totalFetched: number;
  scamRejected: number;
}

export function normalizeGreenhouseJobs(
  raw: unknown,
  company: Company
): AdapterResult {
  const parsed = GreenhouseResponseSchema.parse(raw);
  const now = new Date().toISOString();
  const internships: Internship[] = [];
  let scamRejected = 0;

  for (const job of parsed.jobs) {
    const rawHtml = job.content ?? "";
    const plain = htmlToPlainText(rawHtml);
    if (!isInternshipRole(job.title, plain)) continue;

    if (detectScamRedFlags(`${job.title}\n${plain}`).length > 0) {
      scamRejected++;
      continue;
    }

    const location = job.location?.name?.trim() || "Unspecified";
    const department = job.departments?.[0]?.name ?? null;
    const skills = splitRequiredAndNiceSkills(plain);
    const comp = extractCompensation(plain);
    const officialUrl =
      job.absolute_url || `https://boards.greenhouse.io/${company.board_token}/jobs/${job.id}`;
    const directApplyUrl = officialUrl.includes("#app") ? officialUrl : `${officialUrl}#app`;

    const item: Internship = {
      id: `gh_${company.slug}_${job.id}`,
      company_id: company.id,
      company_name: company.name,
      company_slug: company.slug,
      company_domain: company.official_domain,
      company_logo_url: company.logo_url,
      source: "greenhouse",
      external_id: String(job.id),
      title: job.title.trim(),
      department,
      description_text: plain,
      description_html: sanitizeHtml(rawHtml || `<p>${plain}</p>`),
      skills_required: skills.required,
      skills_nice_to_have: skills.niceToHave,
      skills_extracted: skills.all,
      domain: inferDomain(job.title, plain, department),
      location,
      country: inferCountry(location),
      work_mode: inferWorkMode(location, plain),
      paid: comp.paid,
      stipend_min: comp.min,
      stipend_max: comp.max,
      stipend_currency: comp.currency,
      stipend_period: comp.period,
      duration: extractDuration(plain),
      eligibility_years: extractEligibilityYears(plain),
      deadline: extractDeadline(plain),
      posted_at: job.updated_at ?? now,
      source_url: officialUrl,
      apply_url: directApplyUrl,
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

export async function fetchGreenhouseCompany(company: Company): Promise<AdapterResult> {
  const url = `https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(company.board_token)}/jobs?content=true`;
  const raw = await politeFetchJson<unknown>(url);
  const result = normalizeGreenhouseJobs(raw, company);

  // Enrich up to 5 intern jobs with pay_transparency & deadline detail (polite rate limit)
  for (const job of result.internships.slice(0, 5)) {
    try {
      const detailUrl = `https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(company.board_token)}/jobs/${encodeURIComponent(job.external_id)}?questions=true&pay_transparency=true`;
      const detailRaw = await politeFetchJson<unknown>(detailUrl, { timeoutMs: 8000 });
      const detail = GreenhouseDetailSchema.safeParse(detailRaw);
      if (detail.success) {
        if (detail.data.application_deadline) {
          job.deadline = detail.data.application_deadline.slice(0, 10);
        }
        const range = detail.data.pay_input_ranges?.[0];
        if (range && (range.min_cents || range.max_cents)) {
          const min = range.min_cents ? Math.round(range.min_cents / 100) : null;
          const max = range.max_cents ? Math.round(range.max_cents / 100) : null;
          job.paid = true;
          job.stipend_min = min ?? max;
          job.stipend_max = max ?? min;
          job.stipend_currency = range.currency_type || "USD";
          job.stipend_period = (max ?? min ?? 0) <= 250 ? "hourly" : (max ?? min ?? 0) <= 20000 ? "monthly" : "yearly";
        }
      }
    } catch {
      // Optional detail enrichment — ignore failure gracefully
    }
  }

  return result;
}
