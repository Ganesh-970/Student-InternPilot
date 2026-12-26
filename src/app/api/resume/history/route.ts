import { NextResponse } from "next/server";
import { getSessionContext } from "@/lib/auth";
import { mutateDb, readDb, recomputeUserMatchesInDb } from "@/lib/db/local-store";

export async function GET() {
  const ctx = await getSessionContext();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const resumes = readDb()
    .resumes.filter((r) => r.user_id === ctx.user.id)
    .sort((a, b) => b.version - a.version)
    .map(({ embedding: _e, ...rest }) => rest);

  return NextResponse.json({ resumes });
}

export async function PATCH(req: Request) {
  const ctx = await getSessionContext();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { resume_id } = (await req.json()) as { resume_id?: string };
  if (!resume_id) return NextResponse.json({ error: "Missing resume_id" }, { status: 400 });

  const ok = mutateDb((db) => {
    const userResumes = db.resumes.filter((r) => r.user_id === ctx.user.id);
    const target = userResumes.find((r) => r.id === resume_id);
    if (!target) return false;
    for (const r of userResumes) r.is_active = r.id === resume_id;
    recomputeUserMatchesInDb(db, ctx.user.id);
    return true;
  });

  if (!ok) return NextResponse.json({ error: "Resume not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
