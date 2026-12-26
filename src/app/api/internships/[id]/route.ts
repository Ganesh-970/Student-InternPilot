import { NextResponse } from "next/server";
import { getSessionContext } from "@/lib/auth";
import { attachCompanyToInternship, readDb } from "@/lib/db/local-store";
import type { EnrichedInternship } from "@/lib/types";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const ctx = await getSessionContext();
  const db = readDb();

  const item = db.internships.find((i) => i.id === id);
  if (!item) {
    return NextResponse.json({ error: "Internship not found" }, { status: 404 });
  }

  const hasResume = ctx
    ? db.resumes.some((r) => r.user_id === ctx.user.id && r.is_active)
    : false;

  const enrich = (i: typeof item): EnrichedInternship => ({
    ...i,
    embedding: [],
    company: attachCompanyToInternship(i, db.companies),
    match:
      ctx && hasResume
        ? db.matches.find((m) => m.user_id === ctx.user.id && m.internship_id === i.id) ?? null
        : null,
    saved: ctx
      ? db.saved_jobs.some((s) => s.user_id === ctx.user.id && s.internship_id === i.id)
      : false,
    application: ctx
      ? db.applications.find((a) => a.user_id === ctx.user.id && a.internship_id === i.id) ?? null
      : null,
  });

  const similar = db.internships
    .filter((i) => i.status === "live" && i.id !== item.id)
    .map((i) => {
      const domainBonus = i.domain === item.domain ? 3 : 0;
      const skillOverlap = i.skills_extracted.filter((s) =>
        item.skills_extracted.includes(s)
      ).length;
      return { item: i, score: domainBonus + skillOverlap };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((x) => enrich(x.item));

  return NextResponse.json({
    internship: enrich(item),
    company: db.companies.find((c) => c.id === item.company_id) ?? null,
    similar,
    hasResume,
  });
}
