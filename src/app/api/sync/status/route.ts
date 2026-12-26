import { NextResponse } from "next/server";
import { getAutoSyncStatus, recordSyncComplete, startBackgroundAutoSync } from "@/lib/auto-sync";
import { runIngestionPipeline } from "../../../../../workers/ingest-core";

export async function GET() {
  // Ensure the 30-minute in-process scheduler is active while the server runs
  startBackgroundAutoSync(() => runIngestionPipeline());
  return NextResponse.json(getAutoSyncStatus());
}

export async function POST() {
  // Manual "Check for new internships now" trigger from the live status bar
  const summary = await runIngestionPipeline();
  recordSyncComplete(
    summary.runs.length,
    summary.totalNew,
    summary.usedDemoFallback ? "official_catalog" : "live"
  );
  return NextResponse.json({
    ...getAutoSyncStatus(),
    justChecked: true,
    newFound: summary.totalNew,
    checkedBoards: summary.runs.length,
  });
}
