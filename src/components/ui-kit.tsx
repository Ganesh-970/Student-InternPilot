"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  BadgeCheck,
  CalendarClock,
  CalendarDays,
  ExternalLink,
} from "lucide-react";
import type { EnrichedInternship } from "@/lib/types";
import { cn, daysUntil, formatRelativeDate, formatStipend, getCompanyInitials } from "@/lib/utils";

export function formatShortDate(iso: string | null | undefined): string {
  if (!iso) return "Check official site";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Check official site";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function CompanyAvatar({
  name,
  slug,
  size = "md",
}: {
  name: string;
  slug?: string;
  size?: "sm" | "md" | "lg";
}) {
  const palette = [
    "from-rose-600 to-red-800",
    "from-red-700 to-rose-900",
    "from-rose-500 to-red-700",
    "from-zinc-700 to-rose-900",
    "from-red-600 to-neutral-900",
    "from-rose-700 to-zinc-800",
  ];
  const hash = (slug ?? name).split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const grad = palette[hash % palette.length];
  const dims =
    size === "sm"
      ? "w-8 h-8 text-xs rounded-xl"
      : size === "lg"
      ? "w-14 h-14 text-lg rounded-2xl"
      : "w-10 h-10 text-sm rounded-xl";

  return (
    <div
      className={cn(
        "shrink-0 bg-gradient-to-br border border-white/10 flex items-center justify-center font-display font-bold text-white shadow-inner select-none",
        grad,
        dims
      )}
      aria-hidden="true"
    >
      {getCompanyInitials(name)}
    </div>
  );
}

export function VerifiedOfficialBadge({
  url,
  source,
  isDemoSeed,
  isVerifiedGovt = false,
}: {
  url: string;
  source: string;
  isDemoSeed?: boolean;
  isVerifiedGovt?: boolean;
}) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      className={cn(
        "bounce-chip inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
        isVerifiedGovt
          ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/35"
          : isDemoSeed
          ? "bg-amber-500/10 text-amber-300 border-amber-500/30"
          : "bg-rose-500/12 text-rose-300 border-rose-500/30"
      )}
      title={
        isVerifiedGovt
          ? "Verified central government internship source"
          : isDemoSeed
          ? "Official company / institute careers portal"
          : `Direct from company via ${source} official ATS API`
      }
    >
      <BadgeCheck className="w-3.5 h-3.5" />
      {isVerifiedGovt
        ? "Verified Government"
        : isDemoSeed
        ? "Official Portal"
        : `Direct from company · ${source}`}
      <ExternalLink className="w-2.5 h-2.5 opacity-75" />
    </a>
  );
}

export function InternshipCard({
  item,
  onSaveToggle,
  onApply,
  compact = false,
}: {
  item: EnrichedInternship;
  onSaveToggle?: (id: string) => void;
  onApply?: (item: EnrichedInternship) => void;
  compact?: boolean;
  showResumePrompt?: boolean;
}) {
  const stipendText = formatStipend(
    item.paid,
    item.stipend_min,
    item.stipend_max,
    item.stipend_currency,
    item.stipend_period
  );
  const daysLeft = daysUntil(item.deadline);
  const urgent = daysLeft !== null && daysLeft >= 0 && daysLeft <= 7;

  return (
    <motion.article
      whileHover={{ y: -3, scale: 1.008 }}
      transition={{ type: "spring", stiffness: 380, damping: 24 }}
      className={cn(
        "glass-panel rounded-2xl p-5 flex flex-col justify-between gap-3.5 border border-border/80 hover:border-rose-500/45 transition-colors group",
        compact && "p-4"
      )}
    >
      <div className="space-y-3">
        <div className="flex items-start gap-3 min-w-0">
          <CompanyAvatar name={item.company.name} slug={item.company.slug} />
          <div className="min-w-0 flex-1">
            <Link
              href={`/companies/${item.company.slug}`}
              className="text-xs font-medium text-rose-300/90 hover:text-rose-200 transition truncate block"
            >
              {item.company.name}
            </Link>
            <Link href={`/internships/${item.id}`}>
              <h3 className="font-display font-semibold text-base leading-snug group-hover:text-rose-300 transition line-clamp-2">
                {item.title}
              </h3>
            </Link>
          </div>
        </div>

        {/* Status, Mode, Location, Stipend */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <VerifiedOfficialBadge
            url={item.source_url}
            source={item.source}
            isDemoSeed={item.is_demo_seed}
          />
          <span className="rounded-full bg-secondary px-2.5 py-0.5 text-secondary-foreground capitalize">
            {item.work_mode}
          </span>
          <span className="rounded-full bg-secondary px-2.5 py-0.5 text-secondary-foreground truncate max-w-[180px]">
            {item.location}
          </span>
          <span
            className={cn(
              "rounded-full px-2.5 py-0.5 font-medium",
              item.paid === true
                ? "bg-emerald-500/12 text-emerald-300"
                : item.paid === false
                ? "bg-zinc-500/15 text-zinc-300"
                : "bg-secondary text-muted-foreground"
            )}
          >
            {stipendText}
          </span>
        </div>

        {/* Prominent Released Date & Last Date to Apply Strip */}
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-secondary/50 border border-border/60 p-2.5 text-[11px]">
          <div className="min-w-0">
            <div className="text-muted-foreground inline-flex items-center gap-1">
              <CalendarDays className="w-3 h-3 text-rose-400 shrink-0" />
              <span>Released</span>
            </div>
            <div className="font-medium text-foreground truncate mt-0.5">
              {formatShortDate(item.posted_at)} ({formatRelativeDate(item.posted_at)})
            </div>
          </div>
          <div className="min-w-0 border-l border-border/60 pl-2.5">
            <div className="text-muted-foreground inline-flex items-center gap-1">
              <CalendarClock className={cn("w-3 h-3 shrink-0", urgent ? "text-amber-400" : "text-rose-400")} />
              <span>Last date</span>
            </div>
            <div className={cn("font-medium truncate mt-0.5", urgent ? "text-amber-300" : "text-foreground")}>
              {item.deadline
                ? `${formatShortDate(item.deadline)}${daysLeft !== null && daysLeft >= 0 ? ` · ${daysLeft}d` : ""}`
                : "Rolling / check site"}
            </div>
          </div>
        </div>

        {!compact && item.skills_required.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {Array.from(new Set(item.skills_required)).slice(0, 4).map((s) => (
              <span
                key={s}
                className="rounded-md bg-secondary/70 border border-border px-2 py-0.5 text-[11px] text-muted-foreground"
              >
                {s}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 pt-3 border-t border-border/60">
        <div className="text-[11px] text-muted-foreground flex items-center gap-2 min-w-0 truncate">
          {item.duration && <span>{item.duration}</span>}
          {item.application && (
            <span className="rounded-full bg-rose-500/15 text-rose-300 px-2 py-0.5 capitalize font-medium">
              {item.application.stage}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onSaveToggle && (
            <button
              type="button"
              onClick={() => onSaveToggle(item.id)}
              className={cn(
                "px-2.5 py-1.5 rounded-xl text-xs font-medium border",
                item.saved
                  ? "bg-rose-500/15 border-rose-500/40 text-rose-300"
                  : "border-border text-muted-foreground hover:text-foreground hover:bg-secondary"
              )}
              aria-label={item.saved ? "Unsave internship" : "Save internship"}
            >
              {item.saved ? "Saved" : "Save"}
            </button>
          )}
          <Link
            href={`/internships/${item.id}`}
            className="bounce-chip px-2.5 py-1.5 rounded-xl text-xs font-medium border border-border hover:bg-secondary"
          >
            Details
          </Link>
          {onApply ? (
            <button
              type="button"
              onClick={() => onApply(item)}
              className="gradient-btn px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1"
            >
              Apply directly
              <ExternalLink className="w-3 h-3" />
            </button>
          ) : (
            <Link
              href={`/internships/${item.id}`}
              className="bounce-chip gradient-btn px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1"
            >
              View
            </Link>
          )}
        </div>
      </div>
    </motion.article>
  );
}

export function SkeletonCard() {
  return (
    <div className="glass-panel rounded-2xl p-5 space-y-4">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl skeleton-shimmer" />
        <div className="flex-1 space-y-2">
          <div className="h-3 w-20 rounded skeleton-shimmer" />
          <div className="h-4 w-3/4 rounded skeleton-shimmer" />
        </div>
      </div>
      <div className="h-12 w-full rounded-xl skeleton-shimmer" />
      <div className="flex gap-2">
        <div className="h-5 w-20 rounded-full skeleton-shimmer" />
        <div className="h-5 w-16 rounded-full skeleton-shimmer" />
      </div>
      <div className="h-8 w-full rounded-xl skeleton-shimmer" />
    </div>
  );
}
