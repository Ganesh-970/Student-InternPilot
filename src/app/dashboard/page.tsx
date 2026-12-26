"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";
import {
  ArrowRight,
  Bookmark,
  Briefcase,
  Building2,
  CalendarClock,
  Compass,
  ExternalLink,
  Flame,
  GraduationCap,
  Kanban,
  MapPin,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { useApp } from "@/components/providers";
import { InternshipCard, SkeletonCard } from "@/components/ui-kit";
import { CountryStateBar } from "@/components/country-state-bar";
import { LiveSyncBar } from "@/components/live-sync-bar";
import { ACADEMIC_PROGRAMS } from "@/lib/academic-programs";
import { getOfficialPortalsForRegion } from "@/lib/official-regional-portals";
import type { EnrichedInternship } from "@/lib/types";
import { daysUntil } from "@/lib/utils";

export default function DashboardPage() {
  const router = useRouter();
  const { user, profile, loadingAuth, refreshAuth } = useApp();
  const [state, setState] = useState("all");
  const [category, setCategory] = useState("india");
  const [includeRemote, setIncludeRemote] = useState(true);

  const [items, setItems] = useState<EnrichedInternship[]>([]);
  const [urgentItems, setUrgentItems] = useState<EnrichedInternship[]>([]);
  const [totalLive, setTotalLive] = useState(0);
  const [totalCompanies, setTotalCompanies] = useState(348);
  const [appliedCount, setAppliedCount] = useState(0);
  const [savedCount, setSavedCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (profile?.state) setState(profile.state);
  }, [profile]);

  const loadData = async (s = state, cat = category, rem = includeRemote) => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        sort: "newest",
        limit: "12",
        include_remote: String(rem),
      });
      if (s && s !== "all") qs.set("state", s);
      if (cat && cat !== "all") qs.set("region", cat);

      const [intRes, urgRes, appRes, savRes, statRes] = await Promise.all([
        fetch(`/api/internships?${qs.toString()}`),
        fetch(`/api/internships?closing_days=7&sort=deadline&limit=4`),
        fetch("/api/applications"),
        fetch("/api/saved"),
        fetch("/api/stats"),
      ]);
      if (intRes.ok) {
        const d = await intRes.json();
        setItems(d.items ?? []);
        setTotalLive(d.totalLive ?? 0);
      }
      if (urgRes.ok) setUrgentItems((await urgRes.json()).items ?? []);
      if (appRes.ok) setAppliedCount(((await appRes.json()).applications ?? []).length);
      if (savRes.ok) setSavedCount(((await savRes.json()).saved ?? []).length);
      if (statRes.ok) {
        const st = await statRes.json();
        if (st.companiesCount) setTotalCompanies(st.companiesCount);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!loadingAuth && !user) {
      router.replace("/login");
      return;
    }
    if (user) loadData(state, category, includeRemote);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadingAuth, user, state, category, includeRemote]);

  const handleLocationChange = async (next: { country: string; state: string; category?: string; includeRemote: boolean }) => {
    setState(next.state);
    setCategory(next.category === "remote" ? "remote" : "india");
    setIncludeRemote(next.includeRemote);
    if (user) {
      await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          country: "India",
          state: next.state === "all" ? "" : next.state,
        }),
      });
      refreshAuth();
    }
  };

  const handleSaveToggle = async (internshipId: string) => {
    const res = await fetch("/api/saved", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ internship_id: internshipId }),
    });
    if (!res.ok) return;
    const d = await res.json();
    toast.success(d.saved ? "Saved!" : "Removed from saved");
    loadData();
  };

  const handleApply = async (item: EnrichedInternship) => {
    window.open(item.apply_url, "_blank", "noopener,noreferrer");
    const res = await fetch("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ internship_id: item.id, stage: "applied" }),
    });
    if (!res.ok) return;
    const d = await res.json();
    if (d.celebrateFirst) confetti({ particleCount: 90, spread: 70, origin: { y: 0.65 } });
    toast.success("Opened official site & logged in Tracker", {
      action: {
        label: "Undo",
        onClick: async () => {
          await fetch(`/api/applications?id=${encodeURIComponent(d.application.id)}`, { method: "DELETE" });
          loadData();
        },
      },
    });
    loadData();
  };

  const portals = getOfficialPortalsForRegion("India", state);

  return (
    <AppShell>
      <div className="space-y-5">
        {/* Live 30-Minute Auto-Sync Bar */}
        <LiveSyncBar onRefreshed={() => loadData()} />

        {/* Greeting */}
        <section className="glass-panel rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border border-border/80">
          <div className="space-y-1">
            <h1 className="font-display text-2xl sm:text-3xl font-bold">
              Welcome, {profile?.full_name?.split(" ")[0] || "Student"}{" "}
              <span className="gradient-text">
                · {totalLive.toLocaleString()} internships live
              </span>
            </h1>
            <p className="text-sm text-muted-foreground">
              Official India portals across {totalCompanies} companies, startups, IITs, NITs, IISERs, banks & PSUs.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 border border-rose-500/30 px-3 py-1.5 text-xs font-semibold text-rose-300">
              <Flame className="w-3.5 h-3.5" />
              {profile?.streak_days ?? 1}-day streak
            </span>
            <Link href="/explore?closing_days=7&sort=deadline" className="bounce-chip gradient-btn px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap">
              Closing Soon
            </Link>
          </div>
        </section>

        {/* Stats */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            { label: "Total Internships", value: totalLive.toLocaleString(), icon: Briefcase, href: "/explore" },
            { label: "Companies & Institutes", value: totalCompanies, icon: Building2, href: "/companies" },
            { label: "In Tracker", value: appliedCount, icon: Kanban, href: "/tracker" },
            { label: "Saved", value: savedCount, icon: Bookmark, href: "/saved" },
          ].map((st) => (
            <Link key={st.label} href={st.href} className="bounce-chip glass-panel rounded-2xl p-4 hover:border-rose-500/40 block">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">{st.label}</span>
                <st.icon className="w-4 h-4 text-rose-400" />
              </div>
              <div className="font-display text-2xl font-bold mt-1.5 tabular-nums">{st.value}</div>
            </Link>
          ))}
        </section>

        {/* India State & Category Filter Bar */}
        <CountryStateBar
          state={state}
          category={category}
          includeRemote={includeRemote}
          onChange={handleLocationChange}
        />

        {/* Closing Soon Strip */}
        {urgentItems.length > 0 && (
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-amber-400" />
                Last date approaching (≤ 7 days)
              </h2>
              <Link href="/explore?closing_days=7&sort=deadline" className="text-xs text-rose-400 hover:underline">
                View all →
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {urgentItems.map((it) => {
                const d = daysUntil(it.deadline);
                return (
                  <Link
                    key={it.id}
                    href={`/internships/${it.id}`}
                    className="bounce-chip glass-panel rounded-2xl p-3.5 border border-amber-500/30 hover:border-amber-400/55 block"
                  >
                    <div className="text-[11px] font-semibold text-amber-300">
                      {d === 0 ? "Last day today" : `${d} day${d === 1 ? "" : "s"} left`}
                    </div>
                    <div className="font-display font-semibold text-sm truncate mt-0.5">{it.title}</div>
                    <div className="text-xs text-muted-foreground truncate">{it.company.name}</div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Newly Released Internships */}
        <section className="space-y-3.5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold">
                Latest released {state !== "all" ? `in ${state}` : "across India"}
              </h2>
              <p className="text-xs text-muted-foreground">
                Showing release date and last date to apply on every card
              </p>
            </div>
            <Link
              href={`/explore?state=${encodeURIComponent(state)}&region=${encodeURIComponent(category === "remote" ? "remote" : "india")}`}
              className="bounce-chip text-xs font-semibold text-rose-400 hover:underline inline-flex items-center gap-1"
            >
              Browse all India ({totalLive.toLocaleString()}) <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => <SkeletonCard key={i} />)}
            </div>
          ) : items.length > 0 ? (
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
              {items.map((item) => (
                <InternshipCard
                  key={item.id}
                  item={item}
                  onSaveToggle={handleSaveToggle}
                  onApply={handleApply}
                />
              ))}
            </div>
          ) : (
            <div className="glass-panel rounded-2xl p-8 text-center space-y-2">
              <Compass className="w-7 h-7 text-rose-400 mx-auto" />
              <div className="font-display font-semibold">No listings for that exact combination</div>
              <p className="text-xs text-muted-foreground">Try enabling &ldquo;Include Remote / Pan-India&rdquo; or picking All Categories.</p>
            </div>
          )}
        </section>

        {/* IITs, NITs, IIITs, Summer / Winter & Workshops (ALL 90 on the same main page!) */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-rose-400" />
              IITs, NITs, IIITs, Summer/Winter & Workshops ({ACADEMIC_PROGRAMS.length} official)
            </h2>
            <span className="text-xs text-muted-foreground">Official institute portals · Amounts in ₹ INR</span>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {ACADEMIC_PROGRAMS.filter((p) => state === "all" || p.state === state || (includeRemote && p.mode === "Online")).map((p) => (
              <a
                key={p.id}
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="bounce-chip glass-panel rounded-2xl border border-border/80 hover:border-rose-500/45 p-4 flex flex-col justify-between gap-2"
              >
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold text-rose-300 flex items-center justify-between">
                    <span>{p.institute}</span>
                    <span className="text-[10px] text-amber-300">{p.types.join(" · ")}</span>
                  </div>
                  <div className="font-display font-semibold text-sm leading-snug line-clamp-2">
                    {p.programName}
                  </div>
                  <div className="text-[11px] text-muted-foreground">{p.city}, {p.state} · {p.mode}</div>
                </div>
                <div className="text-[11px] text-emerald-300 flex items-center justify-between pt-2 border-t border-border/50">
                  <span className="truncate">{p.stipendNote}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-muted-foreground shrink-0 ml-2" />
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* Quick Regional Official Portals */}
        {portals.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-display text-lg font-bold flex items-center gap-2">
              <MapPin className="w-4 h-4 text-rose-400" />
              Featured official portals {state !== "all" ? `— ${state}` : "— India"}
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {portals.slice(0, 6).map((p) => (
                <a
                  key={`${p.company}-${p.city}`}
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bounce-chip glass-panel rounded-2xl p-4 border border-border/80 hover:border-rose-500/45 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="font-display font-semibold text-sm truncate">{p.company}</div>
                    <div className="text-xs text-muted-foreground truncate">{p.program}</div>
                    <div className="text-[11px] text-rose-300/90 mt-1">{p.city}, {p.state}</div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                </a>
              ))}
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}
