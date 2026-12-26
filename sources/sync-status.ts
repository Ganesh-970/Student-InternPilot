import { readDb } from "../src/lib/db/local-store";
import { deduplicateInternships } from "./dedupe";
import { ALL_SOURCE_ADAPTERS } from "./registry";

async function main() {
  const db = readDb();
  const activeAdapters = ALL_SOURCE_ADAPTERS.filter((a) => a.meta.enabled);
  const fetchedChunks = await Promise.all(activeAdapters.map((a) => a.fetch()));
  const allFetched = fetchedChunks.flat();
  const deduped = deduplicateInternships(allFetched);

  console.log("=== Student-InternPilot 74-Source Sync Dashboard ===");
  console.log(`Total sources registered: ${ALL_SOURCE_ADAPTERS.length}`);
  console.log(`Active adapters:          ${activeAdapters.length}`);
  console.log(`Unavailable/stub sources: ${ALL_SOURCE_ADAPTERS.length - activeAdapters.length}`);
  console.log(`Jobs fetched (active):    ${deduped.inputCount}`);
  console.log(`Duplicates merged:        ${deduped.duplicatesRemoved}`);
  console.log(`Jobs after dedupe:        ${deduped.items.length}`);
  console.log("");

  for (const a of ALL_SOURCE_ADAPTERS) {
    const liveCount = db.internships.filter(
      (i) => i.status === "live" && !i.is_demo_seed && i.source === a.meta.id
    ).length;
    const lastRun = db.ingest_runs.find((r) => r.source === a.meta.id)?.created_at ?? "—";
    if (a.meta.enabled || liveCount > 0) {
      console.log(
        `[ACTIVE] #${String(a.meta.number).padStart(2, "0")} ${a.meta.name.padEnd(20)} | live=${String(liveCount).padStart(3)} | sched=${a.meta.schedule.padEnd(9)} | last=${lastRun}`
      );
    }
  }
  console.log("\n(Run GET /api/sources or visit /sources for full 74-source status table.)");
}

main().catch((err) => {
  console.error("sync:status failed:", err);
  process.exit(1);
});
