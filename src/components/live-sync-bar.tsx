"use client";

import React, { useEffect, useState } from "react";
import { RefreshCw, Radio } from "lucide-react";
import { toast } from "sonner";

interface SyncStatus {
  intervalMinutes: number;
  lastSyncAt: string | null;
  secondsUntilNextSync: number;
  running: boolean;
  totalLive: number;
  totalCompanies: number;
  liveAtsCount: number;
  officialPortalCount: number;
}

function formatCountdown(secs: number): string {
  const s = Math.max(0, secs);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

export function LiveSyncBar({ onRefreshed }: { onRefreshed?: () => void }) {
  const [status, setStatus] = useState<SyncStatus | null>(null);
  const [countdown, setCountdown] = useState(1800);
  const [checking, setChecking] = useState(false);

  const load = async () => {
    try {
      const res = await fetch("/api/sync/status", { cache: "no-store" });
      if (!res.ok) return;
      const d = (await res.json()) as SyncStatus;
      setStatus(d);
      setCountdown(d.secondsUntilNextSync);
    } catch {
      // Ignore transient errors
    }
  };

  useEffect(() => {
    load();
    const tick = setInterval(() => {
      setCountdown((prev) => (prev <= 1 ? 1800 : prev - 1));
    }, 1000);
    return () => clearInterval(tick);
  }, []);

  const checkNow = async () => {
    setChecking(true);
    try {
      const res = await fetch("/api/sync/status", { method: "POST" });
      if (!res.ok) {
        toast.error("Sync check failed — please try again.");
        return;
      }
      const d = await res.json();
      setStatus(d);
      setCountdown(d.secondsUntilNextSync ?? 1800);
      toast.success(
        d.newFound > 0
          ? `Found ${d.newFound} new official internships!`
          : `Checked ${d.checkedBoards} official ATS boards — catalog up to date (${d.totalLive} active).`
      );
      onRefreshed?.();
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="glass-panel rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs border border-rose-500/25">
      <div className="flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-1.5 font-semibold text-rose-300">
          <Radio className="w-3.5 h-3.5 animate-pulse" />
          Auto-sync every 30 min
        </span>
        {status && (
          <span className="text-muted-foreground tabular-nums">
            <strong className="text-foreground">{status.totalLive.toLocaleString()}</strong> India internships ·{" "}
            <strong className="text-foreground">{status.totalCompanies}</strong> India companies
          </span>
        )}
        <span className="text-muted-foreground tabular-nums">
          Next check in <strong className="text-rose-300">{formatCountdown(countdown)}</strong>
        </span>
      </div>

      <button
        type="button"
        onClick={checkNow}
        disabled={checking}
        className="px-3 py-1.5 rounded-xl bg-rose-500/15 border border-rose-500/35 hover:bg-rose-500/25 text-rose-200 font-semibold inline-flex items-center gap-1.5 disabled:opacity-60"
      >
        <RefreshCw className={`w-3.5 h-3.5 ${checking ? "animate-spin" : ""}`} />
        {checking ? "Checking..." : "Check new now"}
      </button>
    </div>
  );
}
