"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { useApp } from "@/components/providers";
import type { Company, FeatureFlag, IngestRun } from "@/lib/types";
import { formatRelativeDate } from "@/lib/utils";

interface AdminData {
  companies: Array<Company & { live_count: number }>;
  ingestRuns: IngestRun[];
  featureFlags: FeatureFlag[];
  stats: {
    totalCompanies: number;
    enabledCompanies: number;
    deadCompanies: number;
    liveInternships: number;
    closedInternships: number;
    demoSeedCount: number;
    totalUsers: number;
    schemaVersion: number;
    migrationsApplied: string[];
  };
}

export default function AdminPage() {
  const router = useRouter();
  const { user, loadingAuth } = useApp();
  const [data, setData] = useState<AdminData | null>(null);
  const [loading, setLoading] = useState(true);
  const [ingesting, setIngesting] = useState(false);

  // Add company form
  const [name, setName] = useState("");
  const [atsType, setAtsType] = useState<"greenhouse" | "lever" | "ashby" | "smartrecruiters">("greenhouse");
  const [boardToken, setBoardToken] = useState("");
  const [domain, setDomain] = useState("");

  const loadAdmin = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin");
      if (res.status === 401 || res.status === 403) {
        toast.error("Admin login required");
        router.replace("/login");
        return;
      }
      if (res.ok) setData(await res.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!loadingAuth && !user) {
      router.replace("/login");
      return;
    }
    if (user) loadAdmin();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadingAuth, user]);

  const addCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        ats_type: atsType,
        board_token: boardToken,
        official_domain: domain,
      }),
    });
    const d = await res.json();
    if (!res.ok) {
      toast.error(d.error ?? "Failed to add company");
      return;
    }
    setName("");
    setBoardToken("");
    setDomain("");
    toast.success(`Added ${d.company.name} to official allowlist`);
    loadAdmin();
  };

  const toggleCompany = async (id: string, enabled: boolean) => {
    await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "company", id, enabled }),
    });
    loadAdmin();
  };

  const toggleFlag = async (key: string, enabled: boolean) => {
    await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "flag", key, enabled }),
    });
    toast.success(`Flag ${key} ${enabled ? "enabled" : "disabled"}`);
    loadAdmin();
  };

  const deleteCompany = async (id: string) => {
    await fetch(`/api/admin?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    toast.info("Company removed from allowlist");
    loadAdmin();
  };

  const runIngest = async () => {
    setIngesting(true);
    try {
      const res = await fetch("/api/cron/ingest", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      const d = await res.json();
      toast.success(`Ingestion complete: ${d.totalLive} live, ${d.totalNew} new, ${d.deadDisabled?.length ?? 0} dead disabled`);
      loadAdmin();
    } catch {
      toast.error("Ingestion failed");
    } finally {
      setIngesting(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold flex items-center gap-2">
              <ShieldCheck className="w-7 h-7 text-rose-400" />
              Admin Console
            </h1>
            <p className="text-sm text-muted-foreground">
              Manage official ATS allowlist, run polite ingestion checks, inspect run logs, and toggle feature flags.
            </p>
          </div>
          <button onClick={runIngest} disabled={ingesting} className="gradient-btn px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 self-start disabled:opacity-60">
            <RefreshCw className={`w-4 h-4 ${ingesting ? "animate-spin" : ""}`} />
            {ingesting ? "Running ATS sync..." : "Run ATS Ingestion Now"}
          </button>
        </div>

        {loading || !data ? (
          <div className="h-64 rounded-3xl skeleton-shimmer" />
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
              {[
                { label: "Live Internships", val: data.stats.liveInternships },
                { label: "Closed Jobs", val: data.stats.closedInternships },
                { label: "Demo Seed Rows", val: data.stats.demoSeedCount },
                { label: "Dead Boards Disabled", val: data.stats.deadCompanies },
                { label: "Schema Version", val: `v${data.stats.schemaVersion}` },
              ].map((s) => (
                <div key={s.label} className="glass-panel rounded-2xl p-4">
                  <div className="text-xs text-muted-foreground">{s.label}</div>
                  <div className="font-display text-2xl font-bold mt-1 tabular-nums">{s.val}</div>
                </div>
              ))}
            </div>

            {/* Allowlist CRUD */}
            <section className="glass-panel rounded-3xl p-6 space-y-5">
              <h2 className="font-display text-xl font-bold">Official ATS Board Allowlist ({data.companies.length})</h2>
              <form onSubmit={addCompany} className="grid sm:grid-cols-5 gap-2.5">
                <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Company name" className="h-10 px-3 rounded-xl bg-secondary/60 border border-border text-xs" />
                <select value={atsType} onChange={(e) => setAtsType(e.target.value as typeof atsType)} className="h-10 px-3 rounded-xl bg-secondary/60 border border-border text-xs">
                  <option value="greenhouse">Greenhouse</option>
                  <option value="lever">Lever</option>
                  <option value="ashby">Ashby</option>
                  <option value="smartrecruiters">SmartRecruiters</option>
                </select>
                <input required value={boardToken} onChange={(e) => setBoardToken(e.target.value)} placeholder="Board token (e.g. stripe)" className="h-10 px-3 rounded-xl bg-secondary/60 border border-border text-xs" />
                <input required value={domain} onChange={(e) => setDomain(e.target.value)} placeholder="Official domain (stripe.com)" className="h-10 px-3 rounded-xl bg-secondary/60 border border-border text-xs" />
                <button type="submit" className="gradient-btn h-10 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1">
                  <Plus className="w-3.5 h-3.5" /> Add board
                </button>
              </form>

              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="text-left text-muted-foreground border-b border-border">
                      <th className="py-2 pr-4">Company</th>
                      <th className="py-2 pr-4">ATS</th>
                      <th className="py-2 pr-4">Token</th>
                      <th className="py-2 pr-4">Live</th>
                      <th className="py-2 pr-4">Health</th>
                      <th className="py-2 pr-4">Enabled</th>
                      <th className="py-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {data.companies.map((c) => (
                      <tr key={c.id}>
                        <td className="py-2.5 pr-4 font-semibold">{c.name}</td>
                        <td className="py-2.5 pr-4 uppercase text-[10px]">{c.ats_type}</td>
                        <td className="py-2.5 pr-4 font-mono text-[11px]">{c.board_token}</td>
                        <td className="py-2.5 pr-4 tabular-nums">{c.live_count}</td>
                        <td className="py-2.5 pr-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${c.health === "healthy" ? "bg-emerald-500/15 text-emerald-300" : c.health === "dead" ? "bg-rose-500/15 text-rose-300" : c.health === "degraded" ? "bg-amber-500/15 text-amber-300" : "bg-secondary text-muted-foreground"}`}>
                            {c.health}
                          </span>
                        </td>
                        <td className="py-2.5 pr-4">
                          <input type="checkbox" checked={c.enabled} onChange={(e) => toggleCompany(c.id, e.target.checked)} className="accent-rose-500" />
                        </td>
                        <td className="py-2.5">
                          <button onClick={() => deleteCompany(c.id)} className="p-1 rounded hover:bg-rose-500/20 text-muted-foreground hover:text-rose-300" aria-label="Remove company">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Feature Flags */}
            <section className="glass-panel rounded-3xl p-6 space-y-4">
              <h2 className="font-display text-xl font-bold">Feature Flags</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {data.featureFlags.map((f) => (
                  <label key={f.key} className="flex items-start justify-between gap-3 p-3.5 rounded-2xl bg-secondary/40 border border-border cursor-pointer">
                    <div>
                      <div className="font-mono text-xs font-semibold">{f.key}</div>
                      <div className="text-[11px] text-muted-foreground">{f.description}</div>
                    </div>
                    <input type="checkbox" checked={f.enabled} onChange={(e) => toggleFlag(f.key, e.target.checked)} className="accent-rose-500 mt-1" />
                  </label>
                ))}
              </div>
            </section>

            {/* Ingest Run History */}
            <section className="glass-panel rounded-3xl p-6 space-y-4">
              <h2 className="font-display text-xl font-bold flex items-center gap-2">
                <Activity className="w-5 h-5 text-rose-400" />
                Recent Ingestion Runs
              </h2>
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {data.ingestRuns.map((r) => (
                  <div key={r.id} className="rounded-xl bg-secondary/40 border border-border p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-semibold">{r.company_slug ?? r.source}</span>{" "}
                      <span className="text-muted-foreground">({r.mode}) · {formatRelativeDate(r.created_at)}</span>
                      {r.errors.length > 0 && <div className="text-rose-300 text-[11px] mt-0.5">{r.errors[0].slice(0, 120)}</div>}
                    </div>
                    <div className="flex items-center gap-3 tabular-nums text-[11px] text-muted-foreground">
                      <span>fetched {r.fetched}</span>
                      <span className="text-emerald-400">+{r.new_count}</span>
                      <span className="text-amber-300">closed {r.closed_count}</span>
                      <span>{r.duration_ms}ms</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
}
