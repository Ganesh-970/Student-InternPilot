"use client";

import React, { useEffect, useState } from "react";
import {
  BadgeCheck,
  CheckCircle2,
  Database,
  ExternalLink,
  Search,
  ShieldAlert,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { formatRelativeDate } from "@/lib/utils";

interface SourceRow {
  id: string;
  number: number;
  name: string;
  tier: "1A" | "1B" | "2" | "3" | "4";
  tier_label: string;
  url: string;
  enabled: boolean;
  status: "active" | "unavailable" | "disabled";
  schedule: string;
  method: string;
  is_verified: boolean;
  trust_score: number;
  credentials_env: string[];
  reason: string;
  live_count: number;
  last_synced_at: string | null;
}

interface SourcesPayload {
  totalSources: number;
  activeCount: number;
  unavailableCount: number;
  totalLiveFetched: number;
  duplicatesRemoved: number;
  totalLiveAfterDedupe: number;
  byTier: Record<string, number>;
  sources: SourceRow[];
}

const TIERS = [
  { id: "all", label: "All 74 Sources" },
  { id: "1A", label: "1A · Central Govt (13)" },
  { id: "1B", label: "1B · State Govt (17)" },
  { id: "2", label: "2 · Private Boards (23)" },
  { id: "3", label: "3 · ATS & Careers (11)" },
  { id: "4", label: "4 · APIs & Datasets (10)" },
];

export default function SourcesPage() {
  const [data, setData] = useState<SourcesPayload | null>(null);
  const [tier, setTier] = useState("all");
  const [status, setStatus] = useState("all");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/sources", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  const filtered = (data?.sources ?? []).filter((s) => {
    if (tier !== "all" && s.tier !== tier) return false;
    if (status !== "all" && s.status !== status) return false;
    if (q.trim()) {
      const ql = q.toLowerCase();
      return (
        s.name.toLowerCase().includes(ql) ||
        s.reason.toLowerCase().includes(ql) ||
        s.id.toLowerCase().includes(ql)
      );
    }
    return true;
  });

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold flex items-center gap-2.5">
            <Database className="w-7 h-7 text-rose-400" />
            All 74 Internship Sources
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Nothing is silently dropped. Every source has a dedicated adapter file in <code className="text-rose-300">sources/</code>, compliance status, trust score, and live count.
          </p>
        </div>

        {/* Summary Cards */}
        {data && (
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            {[
              { label: "Total Registered", val: data.totalSources },
              { label: "Active Public APIs", val: data.activeCount, cls: "text-emerald-400" },
              { label: "Unavailable / Stubs", val: data.unavailableCount, cls: "text-amber-300" },
              { label: "Duplicates Merged", val: data.duplicatesRemoved },
              { label: "Live After Dedupe", val: data.totalLiveAfterDedupe, cls: "text-rose-300" },
            ].map((st) => (
              <div key={st.label} className="glass-panel rounded-2xl p-4">
                <div className="text-[11px] text-muted-foreground">{st.label}</div>
                <div className={`font-display text-2xl font-bold mt-1 tabular-nums ${st.cls ?? ""}`}>
                  {st.val}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Filters */}
        <div className="glass-panel rounded-2xl p-4 space-y-3 border border-border/80">
          <div className="flex flex-wrap gap-1.5">
            {TIERS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTier(t.id)}
                className={`bounce-chip px-3 py-1.5 rounded-full text-xs font-medium border ${
                  tier === t.id
                    ? "bg-rose-600/20 border-rose-500/50 text-rose-200"
                    : "bg-secondary/50 border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search source name or reason..."
                className="w-full h-9 pl-9 pr-3 rounded-xl bg-secondary border border-border text-xs outline-none focus:border-rose-500"
              />
            </div>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="h-9 px-3 rounded-xl bg-secondary border border-border text-xs outline-none"
            >
              <option value="all">All statuses</option>
              <option value="active">Active only</option>
              <option value="unavailable">Unavailable only</option>
            </select>
          </div>
        </div>

        {/* Table / Cards */}
        {loading ? (
          <div className="h-72 rounded-3xl skeleton-shimmer" />
        ) : (
          <div className="space-y-2.5">
            {filtered.map((s) => (
              <div
                key={s.id}
                className="glass-panel rounded-2xl p-4 border border-border/75 hover:border-rose-500/35 flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-mono text-muted-foreground">
                      #{String(s.number).padStart(2, "0")}
                    </span>
                    <h2 className="font-display font-bold text-sm">{s.name}</h2>
                    <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium">
                      Tier {s.tier}
                    </span>
                    {s.status === "active" ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                        <CheckCircle2 className="w-3 h-3" /> active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/12 border border-amber-500/30 px-2 py-0.5 text-[10px] font-medium text-amber-300">
                        <ShieldAlert className="w-3 h-3" /> {s.status}
                      </span>
                    )}
                    {s.is_verified && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                        <BadgeCheck className="w-3 h-3" /> Verified Government
                      </span>
                    )}
                    {s.tier === "3" && s.status === "active" && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 border border-rose-500/30 px-2 py-0.5 text-[10px] font-semibold text-rose-300">
                        Direct from company
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">{s.reason}</p>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs shrink-0">
                  <div className="text-right tabular-nums">
                    <div className="font-semibold text-foreground">{s.live_count} live jobs</div>
                    <div className="text-[10px] text-muted-foreground">
                      {s.last_synced_at ? `Synced ${formatRelativeDate(s.last_synced_at)}` : s.schedule}
                    </div>
                  </div>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bounce-chip p-2 rounded-xl border border-border hover:border-rose-500/45 hover:bg-secondary"
                    aria-label={`Open ${s.name}`}
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
