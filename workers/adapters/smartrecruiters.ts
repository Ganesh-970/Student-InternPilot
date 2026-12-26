import { z } from "zod";
import type { Company, Internship } from "../../src/lib/types";
import {
  detectScamRedFlags,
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

// Stretch-goal adapter: SmartRecruiters public postings API
export const SmartRecruitersResponseSchema = z.object({
  content: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      releasedDate: z.string().optional().nullable(),
      typeOfEmployment: z.object({ label: z.string().optional() }).optional().nullable(),
      department: z.object({ label: z.string().optional() }).optional().nullable(),
      location: z
        .object({
          city: z.string().optional(),
          region: z.string().optional(),
          country: z.string().optional(),
          remote: z.boolean().optional(),
        })
        .optional()
        .nullable(),
      ref: z.string().optional(),
    })
  ),
});

export function normalizeSmartRecruitersPostings(
  raw: unknown,
  company: Company
): AdapterResult {
  const parsed = SmartRecruitersResponseSchema.parse(raw);
  const now = new Date().toISOString();
  const internships: Internship[] = [];
  let scamRejected = 0;

  for (const job of parsed.content) {
    const emp = job.typeOfEmployment?.label ?? null;
    if (!isInternshipRole(job.name, "", emp)) continue;
    if (detectScamRedFlags(job.name).length > 0) {
      scamRejected++;
      continue;
    }

    const locParts = [job.location?.city, job.location?.region, job.location?.country].filter(Boolean);
    const location = locParts.join(", ") || (job.location?.remote ? "Remote" : "Unspecified");
    const description = `${job.name} — ${job.department?.label ?? "University Programs"} role at ${company.name} (${location}). Visit the official posting for complete requirements.`;
    const skills = splitRequiredAndNiceSkills(description);
    const url = `https://jobs.smartrecruiters.com/${company.board_token}/${job.id}`;

    const item: Internship = {
      id: `sr_${company.slug}_${job.id}`,
      company_id: company.id,
      company_name: company.name,
      company_slug: company.slug,
      company_domain: company.official_domain,
      company_logo_url: company.logo_url,
      source: "smartrecruiters",
      external_id: job.id,
      title: job.name.trim(),
      department: job.department?.label ?? null,
      description_text: description,
      description_html: `<p>${description}</p>`,
      skills_required: skills.required,
      skills_nice_to_have: skills.niceToHave,
      skills_extracted: skills.all,
      domain: inferDomain(job.name, description, job.department?.label),
      location,
      country: inferCountry(location),
      work_mode: inferWorkMode(location, description, job.location?.remote ? "remote" : null),
      paid: null,
      stipend_min: null,
      stipend_max: null,
      stipend_currency: null,
      stipend_period: null,
      duration: extractDuration(description),
      eligibility_years: extractEligibilityYears(description),
      deadline: null,
      posted_at: job.releasedDate ?? now,
      source_url: url,
      apply_url: url,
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

  return { internships, totalFetched: parsed.content.length, scamRejected };
}

export async function fetchSmartRecruitersCompany(company: Company): Promise<AdapterResult> {
  const url = `https://api.smartrecruiters.com/v1/companies/${encodeURIComponent(company.board_token)}/postings?limit=100`;
  const raw = await politeFetchJson<unknown>(url);
  return normalizeSmartRecruitersPostings(raw, company);
}
