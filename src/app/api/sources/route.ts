import { NextResponse } from "next/server";
import { readDb } from "@/lib/db/local-store";
import { ALL_SOURCE_ADAPTERS } from "../../../../sources/registry";
import { deduplicateInternships } from "../../../../sources/dedupe";
import { normalizeExistingToUnified } from "../../../../sources/helpers";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const tierFilter = url.searchParams.get("tier") ?? "all";
  const statusFilter = url.searchParams.get("status") ?? "all";

  const db = readDb();
  const liveRaw = db.internships.filter((i) => i.status === "live" && !i.is_demo_seed);
  const unified = liveRaw.map(normalizeExistingToUnified);
  const deduped = deduplicateInternships(unified);

  const countBySource = new Map<string, number>();
  for (const item of deduped.items) {
    countBySource.set(item.source, (countBySource.get(item.source) ?? 0) + 1);
  }

  let sources = ALL_SOURCE_ADAPTERS.map((adapter) => {
    const m = adapter.meta;
    const lastRun = db.ingest_runs.find((r) => r.source === m.id);
    return {
      ...m,
      live_count: countBySource.get(m.id) ?? 0,
      last_synced_at: lastRun?.created_at ?? null,
      last_error: lastRun?.errors?.[0] ?? null,
    };
  });

  if (tierFilter !== "all") {
    sources = sources.filter((s) => s.tier === tierFilter);
  }
  if (statusFilter !== "all") {
    sources = sources.filter((s) => s.status === statusFilter);
  }

  const allFull = ALL_SOURCE_ADAPTERS.map((a) => a.meta);

  return NextResponse.json({
    totalSources: allFull.length,
    activeCount: allFull.filter((s) => s.status === "active").length,
    unavailableCount: allFull.filter((s) => s.status === "unavailable").length,
    disabledCount: allFull.filter((s) => s.status === "disabled").length,
    totalLiveFetched: deduped.inputCount,
    duplicatesRemoved: deduped.duplicatesRemoved,
    totalLiveAfterDedupe: deduped.items.length,
    byTier: {
      "1A": allFull.filter((s) => s.tier === "1A").length,
      "1B": allFull.filter((s) => s.tier === "1B").length,
      "2": allFull.filter((s) => s.tier === "2").length,
      "3": allFull.filter((s) => s.tier === "3").length,
      "4": allFull.filter((s) => s.tier === "4").length,
    },
    sources,
  });
}
