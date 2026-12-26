"use client";

import React from "react";
import { Globe, MapPin } from "lucide-react";
import { INDIA_STATES_AND_UTS } from "@/lib/countries";

const REGIONS = [
  { id: "india", label: "All India" },
  { id: "remote", label: "Remote (India)" },
] as const;

export function CountryStateBar({
  state,
  category = "india",
  includeRemote,
  onChange,
}: {
  country?: string;
  state: string;
  category?: string;
  includeRemote: boolean;
  onChange: (next: { country: string; state: string; category?: string; includeRemote: boolean }) => void;
}) {
  return (
    <div className="glass-panel rounded-2xl p-3.5 sm:p-4 flex flex-wrap items-center gap-3 border border-border/80">
      <div className="flex flex-wrap gap-1.5">
        {REGIONS.map((r) => {
          const active = (category === "remote" ? "remote" : "india") === r.id;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => onChange({ country: "India", state: r.id === "remote" ? "all" : state, category: r.id, includeRemote })}
              className={`bounce-chip px-3 py-1.5 rounded-full text-xs font-medium border ${
                active
                  ? "bg-rose-600/20 border-rose-500/50 text-rose-200"
                  : "bg-secondary/60 border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {r.label}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2">
        <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
        <select
          aria-label="Filter by Indian State or UT"
          value={state || "all"}
          onChange={(e) => onChange({ country: "India", state: e.target.value, category: "india", includeRemote })}
          className="h-9 px-3 rounded-xl bg-secondary border border-border text-xs font-medium outline-none min-w-[175px] cursor-pointer"
        >
          <option value="all">All Indian States / UTs</option>
          {INDIA_STATES_AND_UTS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <label className="inline-flex items-center gap-2 text-xs text-muted-foreground cursor-pointer select-none ml-auto">
        <input
          type="checkbox"
          checked={includeRemote}
          onChange={(e) => onChange({ country: "India", state, category: category === "remote" ? "remote" : "india", includeRemote: e.target.checked })}
          className="accent-rose-500 w-3.5 h-3.5 rounded"
        />
        <Globe className="w-3.5 h-3.5 text-rose-400/80" />
        <span>Include Remote (India)</span>
      </label>
    </div>
  );
}
