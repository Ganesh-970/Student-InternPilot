import { z } from "zod";
import type { Company, Internship } from "../../src/lib/types";
import { sanitizeHtml } from "../../src/lib/utils";
import {
  detectScamRedFlags,
  extractCompensation,
  extractDeadline,
  extractDuration,
  extractEligibilityYears,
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

export const LeverPostingSchema = z.object({
  id: z.string(),
  text: z.string(),
  hostedUrl: z.string().url(),
  applyUrl: z.string().url().optional(),
  descriptionPlain: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  workplaceType: z.string().optional().nullable(),
  createdAt: z.number().optional().nullable(),
  categories: z
    .object({
      location: z.string().optional().nullable(),
      team: z.string().optional().nullable(),
      commitment: z.string().optional().nullable(),
    })
    .optional()
    .nullable(),
});

export const LeverResponseSchema = z.array(LeverPostingSchema);

export function normalizeLeverPostings(raw: unknown, company: Company): AdapterResult {
  const parsed = LeverResponseSchema.parse(raw);
  const now = new Date().toISOString();
  const internships: Internship[] = [];
  let scamRejected = 0;

  for (const job of parsed) {
    const plain = (job.descriptionPlain ?? "").trim();
    const commitment = job.categories?.commitment ?? null;
    if (!isInternshipRole(job.text, plain, commitment)) continue;

    if (detectScamRedFlags(`${job.text}\n${plain}`).length > 0) {
      scamRejected++;
      continue;
    }

    const location = job.categories?.location?.trim() || "Unspecified";
    const department = job.categories?.team ?? null;
    const skills = splitRequiredAndNiceSkills(plain);
    const comp = extractCompensation(plain);

    const item: Internship = {
      id: `lv_${company.slug}_${job.id}`,
      company_id: company.id,
      company_name: company.name,
      company_slug: company.slug,
      company_domain: company.official_domain,
      company_logo_url: company.logo_url,
      source: "lever",
      external_id: job.id,
      title: job.text.trim(),
      department,
      description_text: plain,
      description_html: sanitizeHtml(job.description || `<p>${plain.replace(/\n/g, "<br/>")}</p>`),
      skills_required: skills.required,
      skills_nice_to_have: skills.niceToHave,
      skills_extracted: skills.all,
      domain: inferDomain(job.text, plain, department),
      location,
      country: inferCountry(location),
      work_mode: inferWorkMode(location, plain, job.workplaceType),
      paid: comp.paid,
      stipend_min: comp.min,
      stipend_max: comp.max,
      stipend_currency: comp.currency,
      stipend_period: comp.period,
      duration: extractDuration(plain),
      eligibility_years: extractEligibilityYears(plain),
      deadline: extractDeadline(plain),
      posted_at: job.createdAt ? new Date(job.createdAt).toISOString() : now,
      source_url: job.hostedUrl,
      apply_url: job.applyUrl || job.hostedUrl,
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

  return { internships, totalFetched: parsed.length, scamRejected };
}

export async function fetchLeverCompany(company: Company): Promise<AdapterResult> {
  const url = `https://api.lever.co/v0/postings/${encodeURIComponent(company.board_token)}?mode=json`;
  const raw = await politeFetchJson<unknown>(url);
  return normalizeLeverPostings(raw, company);
}
