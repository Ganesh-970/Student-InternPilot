"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Building2, CheckCircle2, ExternalLink, ShieldAlert } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { CompanyAvatar } from "@/components/ui-kit";
import { INDIA_ORG_CATALOG } from "@/lib/india-catalog";
import type { Company } from "@/lib/types";

interface CompanyWithCount extends Company {
  live_count: number;
  closed_count: number;
}

export default function CompaniesPage() {
  const [tab, setTab] = useState<"live" | "portals">("live");
  const [companies, setCompanies] = useState<CompanyWithCount[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/companies")
      .then((r) => r.json())
      .then((d) => setCompanies(d.companies ?? []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold flex items-center gap-2">
              <Building2 className="w-7 h-7 text-rose-400" />
              Verified Companies & Portals
            </h1>
            <p className="text-sm text-muted-foreground">
              Real live direct-apply ATS boards are strictly separated from non-API company portals so you never see fake job listings.
            </p>
          </div>
          <div className="inline-flex rounded-2xl bg-secondary p-1 border border-border self-start">
            <button
              onClick={() => setTab("live")}
              className={`px-4 py-2 rounded-xl text-xs font-semibold ${
                tab === "live" ? "gradient-btn" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Live India ATS ({companies.length})
            </button>
            <button
              onClick={() => setTab("portals")}
              className={`px-4 py-2 rounded-xl text-xs font-semibold ${
                tab === "portals" ? "bg-card text-foreground shadow" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              India Portals ({INDIA_ORG_CATALOG.length})
            </button>
          </div>
        </div>

        {tab === "live" ? (
          loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="h-32 rounded-2xl skeleton-shimmer" />)}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {companies.map((c) => (
                <Link
                  key={c.id}
                  href={`/companies/${c.slug}`}
                  className="bounce-chip glass-panel rounded-2xl p-5 border border-border/80 hover:border-rose-500/45 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start gap-3">
                    <CompanyAvatar name={c.name} slug={c.slug} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="font-display font-bold truncate">{c.name}</h2>
                        <span className="text-[10px] uppercase tracking-wider rounded-full bg-secondary px-2 py-0.5 text-muted-foreground shrink-0">
                          {c.ats_type}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{c.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs pt-3 border-t border-border/60">
                    <span className="font-semibold text-rose-300 tabular-nums">
                      {c.live_count} live open · {c.closed_count} auto-closed
                    </span>
                    <span className="inline-flex items-center gap-1 text-muted-foreground">
                      {c.health === "dead" ? (
                        <><ShieldAlert className="w-3.5 h-3.5 text-rose-400" /> Disabled</>
                      ) : (
                        <><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Verified</>
                      )}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )
        ) : (
          <div className="space-y-4">
            <div className="rounded-2xl bg-rose-950/30 border border-rose-500/25 px-4 py-3 text-xs text-rose-200">
              Honesty note: These Indian companies, IITs, NITs, and Govt institutes do not expose public ATS JSON APIs, so we link straight to their official careers/fellowship portal instead of listing fake individual roles.
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {INDIA_ORG_CATALOG.map((org) => (
                <a
                  key={org.slug}
                  href={org.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bounce-chip glass-panel rounded-2xl p-4 border border-border/80 hover:border-rose-500/45 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="font-display font-semibold text-sm truncate">{org.name}</div>
                    <div className="text-[11px] text-muted-foreground line-clamp-2 mt-0.5">{org.desc}</div>
                    <div className="text-[10px] text-rose-300 mt-1.5">{org.city}, {org.state} · Official portal</div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
