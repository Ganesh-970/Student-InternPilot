import { NextResponse } from "next/server";
import { readDb } from "@/lib/db/local-store";
import { isIndiaOnlyLocation, isStrictIndiaInternTitle } from "@/lib/countries";

export async function GET() {
  const db = readDb();
  const companies = db.companies
    .map((c) => {
      const liveCount = db.internships.filter(
        (i) =>
          i.company_id === c.id &&
          i.status === "live" &&
          !i.is_demo_seed &&
          isIndiaOnlyLocation(i.location, i.country) &&
          isStrictIndiaInternTitle(i.title)
      ).length;
      const closedCount = db.internships.filter(
        (i) =>
          i.company_id === c.id &&
          i.status === "closed" &&
          !i.is_demo_seed &&
          isIndiaOnlyLocation(i.location, i.country)
      ).length;
      return { ...c, live_count: liveCount, closed_count: closedCount };
    })
    .filter((c) => c.live_count > 0)
    .sort((a, b) => b.live_count - a.live_count || a.name.localeCompare(b.name));

  return NextResponse.json({ companies });
}
