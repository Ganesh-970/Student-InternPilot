import { NextResponse } from "next/server";
import { APP_CONFIG } from "@/lib/config";
import { getSessionContext } from "@/lib/auth";
import {
  attachCompanyToInternship,
  readDb,
  recomputeUserMatchesInDb,
  mutateDb,
} from "@/lib/db/local-store";
import { inferStateFromLocation, isIndiaOnlyLocation, isStrictIndiaInternTitle } from "@/lib/countries";
import type { EnrichedInternship } from "@/lib/types";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const tab = url.searchParams.get("tab") ?? "all"; // "recommended" | "all"
  const q = (url.searchParams.get("search") ?? url.searchParams.get("q") ?? "").trim().toLowerCase();
  const sourceFilter = (url.searchParams.get("source") ?? "all").trim().toLowerCase();
  const sectorFilter = (url.searchParams.get("sector") ?? "all").trim().toLowerCase();
  const domain = url.searchParams.get("domain") ?? "";
  const categoryFilter = (url.searchParams.get("category") ?? "").trim().toLowerCase();
  const region = url.searchParams.get("region") ?? "all"; // all | india | remote
  const paidFilter = url.searchParams.get("paid") ?? "any"; // any | paid | unpaid
  const workMode = url.searchParams.get("work_mode") ?? "any";
  const isRemoteParam = url.searchParams.get("is_remote");
  const isVerifiedParam = url.searchParams.get("is_verified");
  const state = (url.searchParams.get("state") ?? "").trim();
  const city = (url.searchParams.get("city") ?? "").trim().toLowerCase();
  const includeRemote = url.searchParams.get("include_remote") !== "false";
  const location = (url.searchParams.get("location") ?? "").trim().toLowerCase();
  const companySlug = url.searchParams.get("company") ?? "";
  const duration = (url.searchParams.get("duration") ?? "").trim().toLowerCase();
  const postedWithin = Number(url.searchParams.get("posted_within_days") ?? url.searchParams.get("posted_days") ?? "0");
  const closingWithin = Number(url.searchParams.get("closing_days") ?? "0");
  const minStipend = Number(url.searchParams.get("min_stipend") ?? "0");
  const maxStipend = Number(url.searchParams.get("max_stipend") ?? "0");
  const sort = url.searchParams.get("sort") ?? "newest";
  const page = Math.max(1, Number(url.searchParams.get("page") ?? "0"));
  const limit = Math.min(80, Math.max(1, Number(url.searchParams.get("limit") ?? "24")));
  const offset = page > 0 && !url.searchParams.get("offset") ? (page - 1) * limit : Math.max(0, Number(url.searchParams.get("offset") ?? "0"));

  const ctx = await getSessionContext();
  let db = readDb();

  // Strictly gate star ratings / match scores on whether the user uploaded a resume
  const hasResume = ctx
    ? db.resumes.some((r) => r.user_id === ctx.user.id && r.is_active)
    : false;

  if (ctx && hasResume && !db.matches.some((m) => m.user_id === ctx.user.id)) {
    mutateDb((d) => {
      recomputeUserMatchesInDb(d, ctx.user.id);
    });
    db = readDb();
  }

  // STRICTLY live, real, verified INDIA-ONLY ATS internships (never global / outside India)
  const liveInternships = db.internships.filter(
    (i) =>
      i.status === "live" &&
      !i.is_demo_seed &&
      isIndiaOnlyLocation(i.location, i.country) &&
      isStrictIndiaInternTitle(i.title)
  );
  const matchMap = new Map(
    ctx && hasResume
      ? db.matches.filter((m) => m.user_id === ctx.user.id).map((m) => [m.internship_id, m])
      : []
  );
  const savedSet = new Set(
    ctx ? db.saved_jobs.filter((s) => s.user_id === ctx.user.id).map((s) => s.internship_id) : []
  );
  const appMap = new Map(
    ctx ? db.applications.filter((a) => a.user_id === ctx.user.id).map((a) => [a.internship_id, a]) : []
  );

  const enrich = (i: (typeof liveInternships)[number]): EnrichedInternship => {
    const { embedding: _e, ...rest } = i;
    const derivedState = i.state || inferStateFromLocation(i.location, i.country);
    return {
      ...rest,
      state: derivedState,
      embedding: [],
      company: attachCompanyToInternship(i, db.companies),
      match: hasResume ? matchMap.get(i.id) ?? null : null,
      saved: savedSet.has(i.id),
      application: appMap.get(i.id) ?? null,
    };
  };

  let allEnriched = liveInternships.map(enrich);

  // Country & State facet counts computed across all live roles
  const countryCounts = new Map<string, number>();
  for (const it of allEnriched) {
    const c = it.country || "Global / Remote";
    countryCounts.set(c, (countryCounts.get(c) ?? 0) + 1);
  }

  // Strictly India-only location scope (supports Indian State/UT + India-based Remote)
  const matchesLocationScope = (i: EnrichedInternship) => {
    const locLow = (i.location || "").toLowerCase();
    const isRemote = i.work_mode === "remote" || /\bremote\b/i.test(locLow);

    if (region === "remote" && !isRemote) return false;

    if (state && state !== "all") {
      const sLow = state.toLowerCase();
      const stLow = (i.state || "").toLowerCase();
      if (stLow !== sLow && !locLow.includes(sLow) && !(includeRemote && isRemote)) return false;
    }
    return true;
  };

  const scopedEnriched = allEnriched.filter(matchesLocationScope);

  // Recommended tab & near misses count (only meaningful when user uploaded a resume)
  const qualifyingMatches = hasResume
    ? scopedEnriched
        .filter((i) => i.match && i.match.eligibility_passed && i.match.score_0_to_5 >= APP_CONFIG.MATCH_CUTOFF_SCORE)
        .sort((a, b) => (b.match?.score_0_to_5 ?? 0) - (a.match?.score_0_to_5 ?? 0))
    : [];

  const recommendedItems = qualifyingMatches.slice(0, APP_CONFIG.RECOMMENDED_CAP);
  const recIds = new Set(recommendedItems.map((i) => i.id));

  const nearMissItems =
    ctx && hasResume
      ? scopedEnriched
          .filter((i) => !recIds.has(i.id) && i.match && i.match.score_0_to_5 < APP_CONFIG.MATCH_CUTOFF_SCORE && i.match.score_0_to_5 >= 1.8)
          .sort((a, b) => (b.match?.score_0_to_5 ?? 0) - (a.match?.score_0_to_5 ?? 0))
          .slice(0, APP_CONFIG.NEAR_MISS_COUNT)
      : [];

  // Apply remaining facets
  let filtered = tab === "recommended" && hasResume ? recommendedItems : scopedEnriched;

  if (q) {
    filtered = filtered.filter(
      (i) =>
        i.title.toLowerCase().includes(q) ||
        i.company.name.toLowerCase().includes(q) ||
        i.domain.toLowerCase().includes(q) ||
        i.location.toLowerCase().includes(q) ||
        (i.state ?? "").toLowerCase().includes(q) ||
        i.country.toLowerCase().includes(q) ||
        i.skills_extracted.some((s) => s.toLowerCase().includes(q)) ||
        i.description_text.toLowerCase().includes(q)
    );
  }
  if (domain && domain !== "all") {
    filtered = filtered.filter((i) => i.domain === domain);
  }
  if (paidFilter === "paid") {
    filtered = filtered.filter((i) => i.paid === true);
  } else if (paidFilter === "unpaid") {
    filtered = filtered.filter((i) => i.paid === false);
  }
  if (workMode && workMode !== "any") {
    filtered = filtered.filter((i) => i.work_mode === workMode);
  }
  if (location) {
    filtered = filtered.filter(
      (i) =>
        i.location.toLowerCase().includes(location) ||
        i.country.toLowerCase().includes(location) ||
        (i.state ?? "").toLowerCase().includes(location)
    );
  }
  if (companySlug && companySlug !== "all") {
    filtered = filtered.filter((i) => i.company.slug === companySlug);
  }
  if (duration && duration !== "all") {
    filtered = filtered.filter((i) => (i.duration ?? "").toLowerCase().includes(duration));
  }
  if (postedWithin > 0) {
    const cutoff = Date.now() - postedWithin * 86400000;
    filtered = filtered.filter((i) => (i.posted_at ? new Date(i.posted_at).getTime() >= cutoff : false));
  }
  if (closingWithin > 0) {
    const nowMs = Date.now();
    const maxMs = nowMs + closingWithin * 86400000;
    filtered = filtered.filter((i) => {
      if (!i.deadline) return false;
      const dMs = new Date(i.deadline).getTime();
      return dMs >= nowMs && dMs <= maxMs;
    });
  }
  if (sourceFilter && sourceFilter !== "all") {
    filtered = filtered.filter((i) => i.source.toLowerCase() === sourceFilter);
  }
  if (sectorFilter && sectorFilter !== "all") {
    filtered = filtered.filter((i) => {
      const isStartup = /paytm|zeta|ramp|notion|replit|modal|perplexity|sierra|benchling|swiggy/i.test(i.company.name);
      if (sectorFilter === "startup") return isStartup;
      if (sectorFilter === "private") return !isStartup;
      if (sectorFilter === "government" || sectorFilter === "psu") return false;
      return true;
    });
  }
  if (categoryFilter && categoryFilter !== "all") {
    filtered = filtered.filter((i) => i.domain.toLowerCase().includes(categoryFilter));
  }
  if (isRemoteParam === "true") {
    filtered = filtered.filter((i) => i.work_mode === "remote");
  } else if (isRemoteParam === "false") {
    filtered = filtered.filter((i) => i.work_mode !== "remote");
  }
  if (isVerifiedParam === "true") {
    // Only central govt Tier 1A postings carry is_verified: true
    filtered = filtered.filter((i) => false);
  }
  if (city) {
    filtered = filtered.filter((i) => i.location.toLowerCase().includes(city));
  }
  if (minStipend > 0) {
    filtered = filtered.filter((i) => (i.stipend_max ?? 0) >= minStipend);
  }
  if (maxStipend > 0) {
    filtered = filtered.filter((i) => (i.stipend_min ?? 0) <= maxStipend);
  }

  // Default sort: exact state first, then most recently released!
  filtered = [...filtered].sort((a, b) => {
    if (sort === "stipend") {
      return (b.stipend_max ?? -1) - (a.stipend_max ?? -1);
    }
    if (sort === "deadline") {
      const da = a.deadline ? new Date(a.deadline).getTime() : Number.MAX_SAFE_INTEGER;
      const dbTime = b.deadline ? new Date(b.deadline).getTime() : Number.MAX_SAFE_INTEGER;
      return da - dbTime;
    }
    const aExact = state && state !== "all" && (a.state || "").toLowerCase() === state.toLowerCase() ? 1 : 0;
    const bExact = state && state !== "all" && (b.state || "").toLowerCase() === state.toLowerCase() ? 1 : 0;
    if (aExact !== bExact) return bExact - aExact;
    return new Date(b.posted_at ?? 0).getTime() - new Date(a.posted_at ?? 0).getTime();
  });

  const paged = filtered.slice(offset, offset + limit);

  return NextResponse.json({
    items: paged,
    total: filtered.length,
    totalLive: liveInternships.length,
    scopedTotal: scopedEnriched.length,
    hasResume,
    recommendedCount: qualifyingMatches.length,
    recommendedCapCount: recommendedItems.length,
    nearMisses: nearMissItems,
    hasMore: offset + limit < filtered.length,
    containsDemoSeed: liveInternships.some((i) => i.is_demo_seed),
    facets: {
      domains: Array.from(new Set(liveInternships.map((i) => i.domain))).sort(),
      countries: Array.from(countryCounts.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
      companies: db.companies
        .filter((c) => liveInternships.some((i) => i.company_id === c.id))
        .map((c) => ({ slug: c.slug, name: c.name }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    },
  });
}
