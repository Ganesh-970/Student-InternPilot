"use client";

import React from "react";
import { Calendar, ExternalLink, GraduationCap, MapPin } from "lucide-react";
import type { AcademicProgram } from "@/lib/academic-programs";

export function AcademicProgramCard({ p }: { p: AcademicProgram }) {
  return (
    <article className="glass-panel rounded-2xl p-5 border border-border/80 hover:border-rose-500/45 flex flex-col justify-between gap-3.5 transition">
      <div className="space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className="text-[11px] font-semibold text-rose-300 inline-flex items-center gap-1">
              <GraduationCap className="w-3 h-3" />
              {p.institute}
            </span>
            <h3 className="font-display font-semibold text-base leading-snug mt-0.5 line-clamp-2">
              {p.programName}
            </h3>
          </div>
          <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium shrink-0">
            {p.group}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {p.types.map((tp) => (
            <span
              key={tp}
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold border ${
                tp === "Summer"
                  ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                  : tp === "Winter"
                  ? "bg-zinc-500/20 text-zinc-200 border-zinc-400/30"
                  : tp === "Workshop"
                  ? "bg-rose-500/15 text-rose-300 border-rose-500/30"
                  : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
              }`}
            >
              {tp}
            </span>
          ))}
          <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] text-muted-foreground">
            {p.mode}
          </span>
        </div>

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
      </div>

      <div className="pt-3 border-t border-border/60 flex items-center justify-between gap-2">
        <span className="text-[11px] text-emerald-300 truncate">{p.stipendNote}</span>
        <a
          href={p.url}
          target="_blank"
          rel="noopener noreferrer"
          className="bounce-chip gradient-btn px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1 shrink-0"
        >
          Apply / Portal
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </article>
  );
}
