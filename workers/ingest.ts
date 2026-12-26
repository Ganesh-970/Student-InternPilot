import { runIngestionPipeline } from "./ingest-core";

async function main() {
  const companyArg = process.argv.find((a) => a.startsWith("--company="))?.split("=")[1];
  console.log(`[Student-InternPilot] Starting official ATS ingestion${companyArg ? ` for ${companyArg}` : ""}...`);
  const summary = await runIngestionPipeline({ companySlug: companyArg });
  console.log(
    JSON.stringify(
      {
        totalLive: summary.totalLive,
        totalNew: summary.totalNew,
        totalClosed: summary.totalClosed,
        deadDisabled: summary.deadDisabled,
        usedDemoFallback: summary.usedDemoFallback,
        runsCount: summary.runs.length,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error("[Student-InternPilot] Ingestion error:", err);
  process.exit(1);
});
