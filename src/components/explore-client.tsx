"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import confetti from "canvas-confetti";
import {
  Compass,
  LayoutGrid,
  List,
  Search,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { InternshipCard, SkeletonCard } from "@/components/ui-kit";
import { AcademicProgramCard } from "@/components/academic-program-card";
import { ACADEMIC_PROGRAMS, type ProgramType } from "@/lib/academic-programs";
import { CountryStateBar } from "@/components/country-state-bar";
import { LiveSyncBar } from "@/components/live-sync-bar";
import type { EnrichedInternship } from "@/lib/types";
import { useApp } from "@/components/providers";

function ExploreContent() {
  const router = useRouter();
  const sp = useSearchParams();
  const { user, profile } = useApp();

  const [state, setState] = useState(sp.get("state") ?? "all");
  const rawRegion = sp.get("region") ?? sp.get("category");
  const [category, setCategory] = useState(rawRegion === "remote" ? "remote" : "india");
  const [includeRemote, setIncludeRemote] = useState(sp.get("include_remote") !== "false");
  const [q, setQ] = useState(sp.get("q") ?? "");
  const [domain, setDomain] = useState(sp.get("domain") ?? "all");
  const [paid, setPaid] = useState(sp.get("paid") ?? "any");
  const [workMode, setWorkMode] = useState(sp.get("work_mode") ?? "any");
  const [company, setCompany] = useState(sp.get("company") ?? "all");
  const [postedDays, setPostedDays] = useState(sp.get("posted_days") ?? "0");
  const [closingDays, setClosingDays] = useState(sp.get("closing_days") ?? "0");
  const [sourceFilter, setSourceFilter] = useState(sp.get("source") ?? "all");
  const [sectorFilter, setSectorFilter] = useState(sp.get("sector") ?? "all");
  const [programType, setProgramType] = useState<"all" | ProgramType | "companies">("all");
  const [sort, setSort] = useState(sp.get("sort") ?? "newest");
  const [view, setView] = useState<"grid" | "list">("grid");

  const [items, setItems] = useState<EnrichedInternship[]>([]);
  const [total, setTotal] = useState(0);
  const [totalLive, setTotalLive] = useState(0);
  const [domains, setDomains] = useState<string[]>([]);
  const [companies, setCompanies] = useState<Array<{ slug: string; name: string }>>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!sp.get("state") && profile?.state) setState(profile.state);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.state]);

  const buildQuery = useCallback(
    (offset = 0) => {
      const p = new URLSearchParams();
      if (state && state !== "all") p.set("state", state);
      p.set("region", category === "remote" ? "remote" : "india");
      if (!includeRemote) p.set("include_remote", "false");
      if (q.trim()) p.set("q", q.trim());
      if (domain !== "all") p.set("domain", domain);
      if (paid !== "any") p.set("paid", paid);
      if (workMode !== "any") p.set("work_mode", workMode);
      if (company !== "all") p.set("company", company);
      if (postedDays !== "0") p.set("posted_days", postedDays);
      if (closingDays !== "0") p.set("closing_days", closingDays);
      if (sourceFilter !== "all") p.set("source", sourceFilter);
      if (sectorFilter !== "all") p.set("sector", sectorFilter);
      p.set("sort", sort);
      p.set("limit", "24");
      p.set("offset", String(offset));
      return p;
    },
    [state, category, includeRemote, q, domain, paid, workMode, company, postedDays, closingDays, sourceFilter, sectorFilter, sort]
  );

  const fetchItems = useCallback(
    async (append = false) => {
      if (!append) setLoading(true);
      const p = buildQuery(append ? items.length : 0);
      router.replace(`/explore?${p.toString()}`, { scroll: false });
      try {
        const res = await fetch(`/api/internships?${p.toString()}`);
        if (!res.ok) return;
        const d = await res.json();
        setItems((prev) => (append ? [...prev, ...(d.items ?? [])] : d.items ?? []));
        setTotal(d.total ?? 0);
        setTotalLive(d.totalLive ?? 0);
        setHasMore(Boolean(d.hasMore));
        if (d.facets?.domains) setDomains(d.facets.domains);
        if (d.facets?.companies) setCompanies(d.facets.companies);
      } finally {
        setLoading(false);
      }
    },
    [buildQuery, items.length, router]
  );

  useEffect(() => {
    const t = setTimeout(() => fetchItems(false), 100);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, category, includeRemote, q, domain, paid, workMode, company, postedDays, closingDays, sourceFilter, sectorFilter, sort]);

  const clearFilters = () => {
    setState("all");
    setCategory("india");
    setIncludeRemote(true);
    setQ("");
    setDomain("all");
    setPaid("any");
    setWorkMode("any");
    setCompany("all");
    setPostedDays("0");
    setClosingDays("0");
    setSourceFilter("all");
    setSectorFilter("all");
    setSort("newest");
  };

  const handleSaveToggle = async (id: string) => {
    if (!user) {
      toast.info("Sign in to save internships");
      router.push("/login");
      return;
    }
    const res = await fetch("/api/saved", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ internship_id: id }),
    });
    if (!res.ok) return;
    const d = await res.json();
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, saved: d.saved } : it)));
    toast.success(d.saved ? "Saved!" : "Removed from saved");
  };

  const handleApply = async (item: EnrichedInternship) => {
    window.open(item.apply_url, "_blank", "noopener,noreferrer");
    if (!user) {
      toast.info("Opened official site — sign in to track your application.");
      return;
    }
    const res = await fetch("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ internship_id: item.id, stage: "applied" }),
    });
    if (!res.ok) return;
    const d = await res.json();
    if (d.celebrateFirst) confetti({ particleCount: 90, spread: 70, origin: { y: 0.65 } });
    setItems((prev) =>
      prev.map((it) => (it.id === item.id ? { ...it, application: d.application } : it))
    );
    toast.success("Opened official site & logged in Tracker", {
      action: {
        label: "Undo",
        onClick: async () => {
          await fetch(`/api/applications?id=${encodeURIComponent(d.application.id)}`, { method: "DELETE" });
          fetchItems(false);
        },
      },
    });
  };

  const filteredInstitutes = React.useMemo(() => {
    if (programType === "companies") return [];
    const ql = q.trim().toLowerCase();
    return ACADEMIC_PROGRAMS.filter((p) => {
      if (programType !== "all" && !p.types.includes(programType)) return false;
      if (state !== "all" && p.state !== state && !(includeRemote && p.mode === "Online")) return false;
      if (workMode === "remote" && p.mode !== "Online") return false;
      if (workMode === "onsite" && p.mode !== "Onsite") return false;
      if (workMode === "hybrid" && p.mode !== "Hybrid") return false;
      if (ql) {
        const hay = `${p.institute} ${p.programName} ${p.description} ${p.domains.join(" ")} ${p.city} ${p.state}`.toLowerCase();
        if (!hay.includes(ql)) return false;
      }
      return true;
    });
  }, [programType, state, includeRemote, workMode, q]);

  const showCompanies = programType === "all" || programType === "companies";

  return (
    <AppShell>
      <div className="space-y-4">
        <LiveSyncBar onRefreshed={() => fetchItems(false)} />

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h1 className="font-display text-3xl font-bold">India-Only Companies, IITs, NITs & Workshops</h1>
            <p className="text-sm text-muted-foreground">
              Showing <strong className="text-foreground">{(showCompanies ? total : 0) + filteredInstitutes.length}</strong> India-only opportunities in one unified page · All amounts in <strong>₹ INR</strong>
              {state !== "all" ? ` · ${state}` : ""}
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-xl border border-border p-1 bg-secondary/50 self-start">
            <button onClick={() => setView("grid")} className={`p-1.5 rounded-lg ${view === "grid" ? "bg-card text-foreground" : "text-muted-foreground"}`} aria-label="Grid view">
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button onClick={() => setView("list")} className={`p-1.5 rounded-lg ${view === "list" ? "bg-card text-foreground" : "text-muted-foreground"}`} aria-label="List view">
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        <CountryStateBar
          state={state}
          category={category}
          includeRemote={includeRemote}
          onChange={(next) => {
            setState(next.state);
            setCategory(next.category === "remote" ? "remote" : "india");
            setIncludeRemote(next.includeRemote);
          }}
        />

        {/* Filters */}
        <div className="glass-panel rounded-2xl p-4 space-y-3 border border-border/80">
          <div className="grid sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
            <div className="relative sm:col-span-2">
              <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search Paytm, Tata, IIT, React, Python..."
                className="w-full h-10 pl-10 pr-4 rounded-xl bg-secondary border border-border text-sm outline-none focus:border-rose-500"
              />
            </div>

            <select value={domain} onChange={(e) => setDomain(e.target.value)} className="h-10 px-3 rounded-xl bg-secondary border border-border text-xs outline-none">
              <option value="all">All domains</option>
              {domains.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>

            <select value={paid} onChange={(e) => setPaid(e.target.value)} className="h-10 px-3 rounded-xl bg-secondary border border-border text-xs outline-none">
              <option value="any">Paid & Unpaid</option>
              <option value="paid">Paid only</option>
              <option value="unpaid">Unpaid only</option>
            </select>

            <select value={workMode} onChange={(e) => setWorkMode(e.target.value)} className="h-10 px-3 rounded-xl bg-secondary border border-border text-xs outline-none">
              <option value="any">Any work mode</option>
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="onsite">Onsite</option>
            </select>

            <select value={sort} onChange={(e) => setSort(e.target.value)} className="h-10 px-3 rounded-xl bg-secondary border border-border text-xs outline-none">
              <option value="newest">Sort: Newly Released</option>
              <option value="deadline">Sort: Soonest Last Date</option>
              <option value="stipend">Sort: Highest Stipend</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select value={company} onChange={(e) => setCompany(e.target.value)} className="h-8 px-2.5 rounded-lg bg-secondary border border-border text-xs outline-none max-w-[200px]">
              <option value="all">All India companies</option>
              {companies.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>

            <select value={postedDays} onChange={(e) => setPostedDays(e.target.value)} className="h-8 px-2.5 rounded-lg bg-secondary border border-border text-xs outline-none">
              <option value="0">Released: Any time</option>
              <option value="1">Released Today</option>
              <option value="3">Released ≤ 3 days</option>
              <option value="7">Released ≤ 7 days</option>
              <option value="14">Released ≤ 14 days</option>
            </select>

            <select value={closingDays} onChange={(e) => setClosingDays(e.target.value)} className="h-8 px-2.5 rounded-lg bg-secondary border border-border text-xs outline-none">
              <option value="0">Last date: Any</option>
              <option value="7">Closing ≤ 7 days</option>
              <option value="14">Closing ≤ 14 days</option>
              <option value="30">Closing ≤ 30 days</option>
            </select>

            <select value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)} className="h-8 px-2.5 rounded-lg bg-secondary border border-border text-xs outline-none">
              <option value="all">Source: All active</option>
              <option value="greenhouse">Greenhouse</option>
              <option value="lever">Lever</option>
              <option value="ashby">Ashby</option>
              <option value="smartrecruiters">SmartRecruiters</option>
            </select>

            <select value={sectorFilter} onChange={(e) => setSectorFilter(e.target.value)} className="h-8 px-2.5 rounded-lg bg-secondary border border-border text-xs outline-none">
              <option value="all">Sector: All</option>
              <option value="startup">Startup</option>
              <option value="private">Private</option>
              <option value="government">Government</option>
              <option value="psu">PSU</option>
            </select>

            <button onClick={clearFilters} className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1 px-2 py-1 ml-auto">
              <X className="w-3 h-3" /> Reset all
            </button>
          </div>
        </div>

        {/* Unified Type Filter Strip (Companies + IIT/NIT/IIIT + Summer/Winter/Training/Workshops ALL on same page!) */}
        <div className="flex flex-wrap gap-1.5">
          {(["all", "companies", "Summer", "Winter", "Fellowship", "Training", "Workshop"] as const).map((tp) => {
            const label =
              tp === "all"
                ? `All (${total + ACADEMIC_PROGRAMS.length})`
                : tp === "companies"
                ? `Companies Direct Apply (${total})`
                : tp;
            return (
              <button
                key={tp}
                type="button"
                onClick={() => setProgramType(tp)}
                className={`bounce-chip px-3.5 py-1.5 rounded-full text-xs font-semibold border ${
                  programType === tp
                    ? "gradient-btn border-transparent"
                    : "bg-secondary/60 border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Results: Unified Companies + IITs/NITs/IIITs/Workshops on the SAME page */}
        {loading && showCompanies ? (
          <div className={view === "grid" ? "grid md:grid-cols-2 xl:grid-cols-3 gap-4" : "space-y-3"}>
            {[1, 2, 3, 4, 5, 6].map((n) => <SkeletonCard key={n} />)}
          </div>
        ) : (showCompanies ? items.length : 0) + filteredInstitutes.length === 0 ? (
          <div className="glass-panel rounded-2xl p-10 text-center space-y-3">
            <Compass className="w-9 h-9 text-rose-400 mx-auto" />
            <h2 className="font-display text-lg font-bold">No internships match those exact filters</h2>
            <button onClick={() => { clearFilters(); setProgramType("all"); }} className="gradient-btn px-5 py-2 rounded-xl text-xs font-semibold">
              Show all companies & institutions
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {showCompanies && items.length > 0 && (
              <div className="space-y-3">
                <h2 className="font-display text-lg font-bold flex items-center justify-between">
                  <span>Live India Company Internships · Direct Apply ({total})</span>
                  <span className="text-xs font-normal text-muted-foreground">India only · Amounts in ₹ INR</span>
                </h2>
                <div className={view === "grid" ? "grid md:grid-cols-2 xl:grid-cols-3 gap-4" : "space-y-3"}>
                  {items.map((item) => (
                    <InternshipCard
                      key={item.id}
                      item={item}
                      onSaveToggle={handleSaveToggle}
                      onApply={handleApply}
                    />
                  ))}
                </div>
                {hasMore && (
                  <div className="text-center pt-2">
                    <button
                      onClick={() => fetchItems(true)}
                      className="gradient-btn px-7 py-2.5 rounded-xl text-sm font-semibold"
                    >
                      Load more companies ({(total - items.length).toLocaleString()} remaining)
                    </button>
                  </div>
                )}
              </div>
            )}

            {filteredInstitutes.length > 0 && (
              <div className="space-y-3">
                <h2 className="font-display text-lg font-bold flex items-center justify-between">
                  <span>IITs, IISc, NITs, IIITs, IISERs, IIMs, Govt & Workshops ({filteredInstitutes.length})</span>
                  <span className="text-xs font-normal text-muted-foreground">Official institute portals</span>
                </h2>
                <div className={view === "grid" ? "grid md:grid-cols-2 xl:grid-cols-3 gap-4" : "space-y-3"}>
                  {filteredInstitutes.map((p) => (
                    <AcademicProgramCard key={p.id} p={p} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}

export function ExploreClient() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <ExploreContent />
    </Suspense>
  );
}
