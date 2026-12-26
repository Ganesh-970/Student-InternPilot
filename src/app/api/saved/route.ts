import { NextResponse } from "next/server";
import crypto from "crypto";
import { getSessionContext } from "@/lib/auth";
import { attachCompanyToInternship, mutateDb, readDb } from "@/lib/db/local-store";

export async function GET() {
  const ctx = await getSessionContext();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = readDb();
  const saved = db.saved_jobs
    .filter((s) => s.user_id === ctx.user.id)
    .map((s) => {
      const internship = db.internships.find((i) => i.id === s.internship_id);
      if (!internship) return null;
      return {
        ...s,
        internship: {
          ...internship,
          embedding: [],
          company: attachCompanyToInternship(internship, db.companies),
          match: db.matches.find((m) => m.user_id === ctx.user.id && m.internship_id === internship.id) ?? null,
          saved: true,
          application: db.applications.find((a) => a.user_id === ctx.user.id && a.internship_id === internship.id) ?? null,
        },
      };
    })
    .filter(Boolean);

  return NextResponse.json({ saved });
}

export async function POST(req: Request) {
  const ctx = await getSessionContext();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { internship_id } = (await req.json()) as { internship_id?: string };
  if (!internship_id) return NextResponse.json({ error: "Missing internship_id" }, { status: 400 });

  const result = mutateDb((db) => {
    const idx = db.saved_jobs.findIndex(
      (s) => s.user_id === ctx.user.id && s.internship_id === internship_id
    );
    if (idx >= 0) {
      db.saved_jobs.splice(idx, 1);
      return { saved: false };
    }
    db.saved_jobs.push({
      id: `save_${crypto.randomUUID()}`,
      user_id: ctx.user.id,
      internship_id,
      created_at: new Date().toISOString(),
    });
    return { saved: true };
  });

  return NextResponse.json(result);
}
