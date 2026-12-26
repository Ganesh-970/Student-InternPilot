"use client";

import React, { useMemo, useState } from "react";
import {
  BadgeCheck,
  Calendar,
  ExternalLink,
  GraduationCap,
  MapPin,
  Search,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import {
  ACADEMIC_PROGRAMS,
  type InstituteGroup,
  type ProgramType,
} from "@/lib/academic-programs";
import { INDIA_STATES_AND_UTS } from "@/lib/countries";

const PROGRAM_TYPES: Array<"All" | ProgramType> = [
  "All",
  "Summer",
  "Winter",
  "Fellowship",
  "Training",
  "Workshop",
];

const INSTITUTE_GROUPS: Array<"All" | InstituteGroup> = [
  "All",
  "IIT / IISc",
  "NIT / IIIT",
  "IISER / Research",
  "Govt / Workshop",
];

export default function InstitutesPage() {
  const [typeFilter, setTypeFilter] = useState<"All" | ProgramType>("All");
  const [groupFilter, setGroupFilter] = useState<"All" | InstituteGroup>("All");
  const [stateFilter, setStateFilter] = useState("all");
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const ql = q.trim().toLowerCase();
    return ACADEMIC_PROGRAMS.filter((p) => {
      if (typeFilter !== "All" && !p.types.includes(typeFilter)) return false;
      if (groupFilter !== "All" && p.group !== groupFilter) return false;
      if (stateFilter !== "all" && p.state !== stateFilter) return false;
      if (ql) {
        const hay = `${p.institute} ${p.programName} ${p.description} ${p.domains.join(" ")} ${p.city} ${p.state}`.toLowerCase();
        if (!hay.includes(ql)) return false;
      }
      return true;
    });
  }, [typeFilter, groupFilter, stateFilter, q]);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-xs font-medium text-emerald-300">
            <BadgeCheck className="w-3.5 h-3.5" />
            Official Institute & Government Program Portals
          </div>
          <h1 className="font-display text-3xl font-bold flex items-center gap-2.5">
            <GraduationCap className="w-8 h-8 text-rose-400" />
            IITs, NITs, IIITs, Summer / Winter & Workshops
          </h1>
          <p className="text-sm text-muted-foreground max-w-3xl">
            Honest directory of official academic fellowships, summer & winter internships, training programs, and free workshops across India. Every link opens the institute&apos;s real official page — always verify the current batch dates directly there.
          </p>
        </div>

        {/* Filters */}
        <div className="glass-panel rounded-2xl p-4 space-y-3 border border-border/80">
          <div className="flex flex-wrap gap-1.5">
            {PROGRAM_TYPES.map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`bounce-chip px-3.5 py-1.5 rounded-full text-xs font-semibold border ${
                  typeFilter === t
                    ? "gradient-btn border-transparent"
                    : "bg-secondary/60 border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search SURGE, SPARK, FOSSEE, NPTEL, ISRO, AI..."
                className="w-full h-9 pl-9 pr-3 rounded-xl bg-secondary border border-border text-xs outline-none focus:border-rose-500"
              />
            </div>

            <select
              aria-label="Filter by institute type"
              value={groupFilter}
              onChange={(e) => setGroupFilter(e.target.value as "All" | InstituteGroup)}
              className="h-9 px-3 rounded-xl bg-secondary border border-border text-xs outline-none"
            >
              {INSTITUTE_GROUPS.map((g) => (
                <option key={g} value={g}>{g === "All" ? "All Institutes & Govt" : g}</option>
              ))}
            </select>

            <select
              aria-label="Filter by state"
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="h-9 px-3 rounded-xl bg-secondary border border-border text-xs outline-none"
            >
              <option value="all">All States & UTs</option>
              {INDIA_STATES_AND_UTS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="text-xs text-muted-foreground">
          Showing <strong className="text-foreground">{filtered.length}</strong> of {ACADEMIC_PROGRAMS.length} official programs
        </div>

        {/* Cards */}
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((p) => (
            <article
              key={p.id}
              className="glass-panel rounded-2xl p-5 border border-border/80 hover:border-rose-500/45 flex flex-col justify-between gap-4 transition"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold text-rose-300">{p.institute}</span>
                    <h2 className="font-display font-bold text-base leading-snug mt-0.5">
                      {p.programName}
                    </h2>
                  </div>
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium shrink-0">
                    {p.group}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {p.types.map((tp) => (
                    <span
                      key={tp}
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold border ${
                        tp === "Summer"
                          ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                          : tp === "Winter"
                          ? "bg-zinc-500/20 text-zinc-200 border-zinc-400/30"
                          : tp === "Workshop"
                          ? "bg-rose-500/15 text-rose-300 border-rose-500/30"
                          : tp === "Training"
                          ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                          : "bg-red-500/15 text-red-300 border-red-500/30"
                      }`}
                    >
                      {tp}
                    </span>
                  ))}
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] text-muted-foreground">
                    {p.mode}
                  </span>
                </div>

                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                  {p.description}
                </p>

                <div className="rounded-xl bg-secondary/50 border border-border/60 p-2.5 space-y-1 text-[11px]">
                  <div className="flex items-center gap-1.5 text-foreground/90">
                    <Calendar className="w-3 h-3 text-rose-400 shrink-0" />
                    <span className="truncate">{p.typicalWindow}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <MapPin className="w-3 h-3 text-rose-400 shrink-0" />
                    <span className="truncate">{p.city}, {p.state} · {p.eligibility}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {p.domains.slice(0, 4).map((d) => (
                    <span key={d} className="rounded-md bg-secondary/70 border border-border px-2 py-0.5 text-[10px] text-muted-foreground">
                      {d}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-border/60 flex items-center justify-between gap-2">
                <span className="text-[11px] text-emerald-300 truncate">{p.stipendNote}</span>
                <a
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bounce-chip gradient-btn px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1 shrink-0"
                >
                  Official Portal
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
