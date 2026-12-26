import { APP_CONFIG } from "../src/lib/config";
import { mutateDb, readDb, recomputeAllUsersMatchesInDb } from "../src/lib/db/local-store";
import type { Company, IngestRun } from "../src/lib/types";
import { fetchAshbyCompany } from "./adapters/ashby";
import { fetchGreenhouseCompany, type AdapterResult } from "./adapters/greenhouse";
import { fetchLeverCompany } from "./adapters/lever";
import { fetchSmartRecruitersCompany } from "./adapters/smartrecruiters";

async function fetchByAts(company: Company): Promise<AdapterResult> {
  switch (company.ats_type) {
    case "greenhouse":
      return fetchGreenhouseCompany(company);
    case "lever":
      return fetchLeverCompany(company);
    case "ashby":
      return fetchAshbyCompany(company);
    case "smartrecruiters":
      return fetchSmartRecruitersCompany(company);
  }
}

export interface IngestSummary {
  runs: IngestRun[];
  totalLive: number;
  totalNew: number;
  totalClosed: number;
  deadDisabled: string[];
  usedDemoFallback: boolean;
}

export async function runIngestionPipeline(opts?: { companySlug?: string }): Promise<IngestSummary> {
  const dbSnapshot = readDb();
  const targets = dbSnapshot.companies.filter(
    (c) => c.enabled && (!opts?.companySlug || c.slug === opts.companySlug)
  );
  const runs: IngestRun[] = [];
  const deadDisabled: string[] = [];
  let totalNew = 0;
  let totalClosed = 0;
  let liveSuccessCount = 0;

  for (const company of targets) {
    const start = Date.now();
    const errors: string[] = [];
    let fetched = 0;
    let newCount = 0;
    let updatedCount = 0;
    let closedCount = 0;
    let scamRejected = 0;
    let mode: IngestRun["mode"] = "live";

    try {
      const result = await fetchByAts(company);
      liveSuccessCount++;
      fetched = result.totalFetched;
      scamRejected = result.scamRejected;
      const seenKeys = new Set<string>();

      mutateDb((db) => {
        const co = db.companies.find((c) => c.id === company.id);
        if (co) {
          co.last_sync = new Date().toISOString();
          co.health = "healthy";
          co.health_message = `Synced ${result.internships.length} internships (${fetched} total postings)`;
          co.consecutive_failures = 0;
        }

        for (const incoming of result.internships) {
          const key = `${incoming.source}:${incoming.external_id}`;
          seenKeys.add(key);
          const idx = db.internships.findIndex(
            (i) => i.source === incoming.source && i.external_id === incoming.external_id
          );
          if (idx >= 0) {
            const existing = db.internships[idx];
            db.internships[idx] = {
              ...incoming,
              id: existing.id,
              first_seen: existing.first_seen,
              last_seen: new Date().toISOString(),
              status: "live",
              consecutive_misses: 0,
            };
            updatedCount++;
          } else {
            db.internships.push(incoming);
            newCount++;
          }
        }

        // Remove any synthetic/seed rows once real live ATS sync runs
        db.internships = db.internships.filter(
          (i) => !(i.company_id === company.id && i.is_demo_seed)
        );

        // Immediately close jobs that disappeared from this company's live HTTP 200 ATS board
        for (const existing of db.internships) {
          if (existing.company_id !== company.id || existing.is_demo_seed) continue;
          const key = `${existing.source}:${existing.external_id}`;
          if (!seenKeys.has(key) && existing.status === "live") {
            existing.consecutive_misses = (existing.consecutive_misses || 0) + 1;
            if (existing.consecutive_misses >= APP_CONFIG.MAX_CONSECUTIVE_MISSES_BEFORE_CLOSE) {
              existing.status = "closed";
              closedCount++;
            }
          }
        }
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      errors.push(msg);
      mode = "demo_seed";
      mutateDb((db) => {
        const co = db.companies.find((c) => c.id === company.id);
        if (co) {
          co.last_sync = new Date().toISOString();
          co.consecutive_failures = (co.consecutive_failures || 0) + 1;
          if (msg.startsWith("BOARD_NOT_FOUND")) {
            // Auto-disable dead board tokens and log it (Hard Rule 2)
            co.enabled = false;
            co.health = "dead";
            co.health_message = `Auto-disabled dead board token: ${msg}`;
            deadDisabled.push(co.slug);
          } else {
            co.health = "degraded";
            co.health_message = `Live fetch failed (${msg.slice(0, 90)})`;
          }
        }
      });
    }

    totalNew += newCount;
    totalClosed += closedCount;

    const run: IngestRun = {
      id: `run_${company.slug}_${Date.now()}`,
      source: company.ats_type,
      company_slug: company.slug,
      fetched,
      new_count: newCount,
      updated_count: updatedCount,
      closed_count: closedCount,
      scam_rejected: scamRejected,
      errors,
      duration_ms: Date.now() - start,
      mode,
      created_at: new Date().toISOString(),
    };
    runs.push(run);
    mutateDb((db) => {
      db.ingest_runs.unshift(run);
      db.ingest_runs = db.ingest_runs.slice(0, 120);
    });
  }

  const usedDemoFallback = false;
  mutateDb((db) => {
    // Strictly never inject fake/demo seed listings into the live feed
    recomputeAllUsersMatchesInDb(db);
  });

  const finalDb = readDb();
  return {
    runs,
    totalLive: finalDb.internships.filter((i) => i.status === "live").length,
    totalNew,
    totalClosed,
    deadDisabled,
    usedDemoFallback,
  };
}
