// Tracks the 30-minute automatic official ATS internship check cadence.
// Works on Vercel Cron (*/30 * * * *), standalone worker loop, AND inside the local Node server!

import { readDb, mutateDb } from "./db/local-store";
import { isIndiaOnlyLocation, isStrictIndiaInternTitle } from "./countries";

export const AUTO_SYNC_INTERVAL_MINUTES = 30;
export const AUTO_SYNC_INTERVAL_MS = AUTO_SYNC_INTERVAL_MINUTES * 60 * 1000;

interface SyncState {
  lastSyncAt: string | null;
  nextSyncAt: string;
  running: boolean;
  timerStarted: boolean;
  lastSummary: {
    checkedBoards: number;
    totalLive: number;
    newFound: number;
    mode: string;
  } | null;
}

const globalForSync = globalThis as unknown as { __internpilotSyncState?: SyncState };

function getState(): SyncState {
  if (!globalForSync.__internpilotSyncState) {
    const db = readDb();
    const lastRun = db.ingest_runs[0];
    const lastMs = lastRun ? new Date(lastRun.created_at).getTime() : Date.now();
    globalForSync.__internpilotSyncState = {
      lastSyncAt: lastRun?.created_at ?? new Date().toISOString(),
      nextSyncAt: new Date(lastMs + AUTO_SYNC_INTERVAL_MS).toISOString(),
      running: false,
      timerStarted: false,
      lastSummary: lastRun
        ? {
            checkedBoards: 1,
            totalLive: db.internships.filter((i) => i.status === "live").length,
            newFound: lastRun.new_count,
            mode: lastRun.mode,
          }
        : null,
    };
  }
  return globalForSync.__internpilotSyncState;
}

export function getAutoSyncStatus() {
  const state = getState();
  const db = readDb();
  const indiaLive = db.internships.filter(
    (i) =>
      i.status === "live" &&
      !i.is_demo_seed &&
      isIndiaOnlyLocation(i.location, i.country) &&
      isStrictIndiaInternTitle(i.title)
  );
  const totalLive = indiaLive.length;
  const totalCompanies = db.companies.filter((c) => indiaLive.some((i) => i.company_id === c.id)).length;
  const nextMs = new Date(state.nextSyncAt).getTime();
  const now = Date.now();

  // If nextSyncAt already passed, roll forward so UI countdown stays positive
  if (nextMs <= now) {
    state.nextSyncAt = new Date(now + AUTO_SYNC_INTERVAL_MS).toISOString();
  }

  return {
    intervalMinutes: AUTO_SYNC_INTERVAL_MINUTES,
    lastSyncAt: state.lastSyncAt ?? db.ingest_runs[0]?.created_at ?? null,
    nextSyncAt: state.nextSyncAt,
    secondsUntilNextSync: Math.max(0, Math.round((new Date(state.nextSyncAt).getTime() - now) / 1000)),
    running: state.running,
    totalLive,
    totalCompanies,
    liveAtsCount: indiaLive.length,
    officialPortalCount: 0,
    recentRuns: db.ingest_runs.slice(0, 6),
    lastSummary: state.lastSummary,
  };
}

export function recordSyncComplete(checkedBoards: number, newFound: number, mode: string) {
  const state = getState();
  const now = new Date();
  state.lastSyncAt = now.toISOString();
  state.nextSyncAt = new Date(now.getTime() + AUTO_SYNC_INTERVAL_MS).toISOString();
  state.running = false;
  const db = readDb();
  state.lastSummary = {
    checkedBoards,
    totalLive: db.internships.filter((i) => i.status === "live").length,
    newFound,
    mode,
  };
}

export function startBackgroundAutoSync(runFn: () => Promise<{ runs: unknown[]; totalNew: number; totalLive: number }>) {
  const state = getState();
  if (state.timerStarted) return;
  state.timerStarted = true;

  const tick = async () => {
    if (state.running) return;
    state.running = true;
    try {
      const res = await runFn();
      recordSyncComplete(res.runs.length, res.totalNew, "auto_30m");
      mutateDb((db) => {
        db.ingest_runs.unshift({
          id: `run_auto30m_${Date.now()}`,
          source: "auto_scheduler_30m",
          company_slug: null,
          fetched: res.totalLive,
          new_count: res.totalNew,
          updated_count: 0,
          closed_count: 0,
          scam_rejected: 0,
          errors: [],
          duration_ms: 0,
          mode: "live",
          created_at: new Date().toISOString(),
        });
        db.ingest_runs = db.ingest_runs.slice(0, 120);
      });
    } catch {
      state.running = false;
      state.nextSyncAt = new Date(Date.now() + AUTO_SYNC_INTERVAL_MS).toISOString();
    }
  };

  // Every 30 minutes automatically checks official ATS APIs for newly released internships
  const timer = setInterval(tick, AUTO_SYNC_INTERVAL_MS);
  if (typeof timer.unref === "function") timer.unref();
}
