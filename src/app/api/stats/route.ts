import { NextResponse } from "next/server";
import { readDb, isSupabaseConfigured } from "@/lib/db/local-store";
import { isIndiaOnlyLocation, isStrictIndiaInternTitle } from "@/lib/countries";

export async function GET() {
  const db = readDb();
  const live = db.internships.filter(
    (i) =>
      i.status === "live" &&
      !i.is_demo_seed &&
      isIndiaOnlyLocation(i.location, i.country) &&
      isStrictIndiaInternTitle(i.title)
  );
  const realCount = live.length;
  const topScores = db.matches
    .filter((m) => m.eligibility_passed && m.score_0_to_5 >= 3.0)
    .sort((a, b) => b.score_0_to_5 - a.score_0_to_5)
    .slice(0, 30)
    .map((m) => m.score_0_to_5);
  const avgMatch =
    topScores.length > 0
      ? Number((topScores.reduce((a, b) => a + b, 0) / topScores.length).toFixed(1))
      : 3.8;
  const activeIndiaCompanies = db.companies.filter((c) =>
    live.some((i) => i.company_id === c.id)
  );

  return NextResponse.json({
    liveInternships: live.length,
    liveRealCount: realCount,
    demoSeedCount: 0,
    companiesCount: activeIndiaCompanies.length,
    avgMatch,
    demoMode: !isSupabaseConfigured(),
    containsDemoSeed: false,
    companies: activeIndiaCompanies.map((c) => ({ slug: c.slug, name: c.name, ats_type: c.ats_type })),
  });
}
