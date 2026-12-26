import { NextResponse } from "next/server";
import { getSessionContext } from "@/lib/auth";
import { readDb } from "@/lib/db/local-store";
import { generateCoverLetter, generateResumeSuggestions } from "@/lib/ai-extras";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const ctx = await getSessionContext();
  if (!ctx) return NextResponse.json({ error: "Please sign in to use AI assistants." }, { status: 401 });

  const { id } = await params;
  const { action } = (await req.json()) as { action: "cover_letter" | "resume_tips" };
  const db = readDb();

  const internship = db.internships.find((i) => i.id === id);
  if (!internship) return NextResponse.json({ error: "Internship not found" }, { status: 404 });

  const company = db.companies.find((c) => c.id === internship.company_id);
  const resume = db.resumes.find((r) => r.user_id === ctx.user.id && r.is_active) ?? null;
  const match =
    db.matches.find((m) => m.user_id === ctx.user.id && m.internship_id === id) ?? null;

  if (action === "cover_letter") {
    const result = await generateCoverLetter(
      ctx.profile,
      resume,
      internship,
      company?.name ?? "the company",
      match
    );
    return NextResponse.json({ ...result, label: "AI-generated" });
  }

  const result = await generateResumeSuggestions(
    ctx.profile,
    resume,
    internship,
    company?.name ?? "the company",
    match
  );
  return NextResponse.json({ ...result, label: "AI-generated" });
}
