import { NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { getSessionContext } from "@/lib/auth";
import { attachCompanyToInternship, mutateDb, readDb } from "@/lib/db/local-store";

const CreateAppSchema = z.object({
  internship_id: z.string(),
  stage: z.enum(["saved", "applied", "assessment", "interview", "offer", "rejected"]).default("applied"),
  notes: z.string().max(2000).optional(),
  follow_up_at: z.string().nullable().optional(),
});

const UpdateAppSchema = z.object({
  id: z.string(),
  stage: z.enum(["saved", "applied", "assessment", "interview", "offer", "rejected"]).optional(),
  notes: z.string().max(2000).optional(),
  follow_up_at: z.string().nullable().optional(),
});

export async function GET() {
  const ctx = await getSessionContext();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = readDb();
  const apps = db.applications
    .filter((a) => a.user_id === ctx.user.id)
    .map((a) => {
      const internship = db.internships.find((i) => i.id === a.internship_id);
      const match = db.matches.find(
        (m) => m.user_id === ctx.user.id && m.internship_id === a.internship_id
      );
      return {
        ...a,
        internship: internship
          ? {
              ...internship,
              embedding: [],
              company: attachCompanyToInternship(internship, db.companies),
            }
          : null,
        match: match ?? null,
      };
    })
    .filter((a) => a.internship !== null)
    .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());

  return NextResponse.json({ applications: apps });
}

export async function POST(req: Request) {
  const ctx = await getSessionContext();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = CreateAppSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid payload" }, { status: 400 });
  }

  const res = mutateDb((db) => {
    const existing = db.applications.find(
      (a) => a.user_id === ctx.user.id && a.internship_id === parsed.data.internship_id
    );
    const now = new Date().toISOString();
    const profile = db.profiles.find((p) => p.user_id === ctx.user.id);
    let celebrateFirst = false;

    if (existing) {
      existing.stage = parsed.data.stage;
      if (parsed.data.stage === "applied" && !existing.applied_at) existing.applied_at = now;
      if (parsed.data.notes !== undefined) existing.notes = parsed.data.notes;
      if (parsed.data.follow_up_at !== undefined) existing.follow_up_at = parsed.data.follow_up_at;
      existing.updated_at = now;
      return { application: existing, celebrateFirst: false, created: false };
    }

    if (parsed.data.stage === "applied" && profile && !profile.first_apply_celebrated) {
      profile.first_apply_celebrated = true;
      celebrateFirst = true;
    }

    const app = {
      id: `app_${crypto.randomUUID()}`,
      user_id: ctx.user.id,
      internship_id: parsed.data.internship_id,
      stage: parsed.data.stage,
      applied_at: parsed.data.stage === "applied" ? now : null,
      notes: parsed.data.notes ?? "",
      follow_up_at: parsed.data.follow_up_at ?? new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
      created_at: now,
      updated_at: now,
    };
    db.applications.push(app);
    return { application: app, celebrateFirst, created: true };
  });

  return NextResponse.json(res);
}

export async function PATCH(req: Request) {
  const ctx = await getSessionContext();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = UpdateAppSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update" }, { status: 400 });
  }

  const updated = mutateDb((db) => {
    const app = db.applications.find(
      (a) => a.id === parsed.data.id && a.user_id === ctx.user.id
    );
    if (!app) return null;
    if (parsed.data.stage) {
      app.stage = parsed.data.stage;
      if (parsed.data.stage === "applied" && !app.applied_at) {
        app.applied_at = new Date().toISOString();
      }
    }
    if (parsed.data.notes !== undefined) app.notes = parsed.data.notes;
    if (parsed.data.follow_up_at !== undefined) app.follow_up_at = parsed.data.follow_up_at;
    app.updated_at = new Date().toISOString();
    return app;
  });

  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ application: updated });
}

export async function DELETE(req: Request) {
  const ctx = await getSessionContext();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = new URL(req.url).searchParams.get("id");
  const internshipId = new URL(req.url).searchParams.get("internship_id");

  mutateDb((db) => {
    db.applications = db.applications.filter((a) => {
      if (a.user_id !== ctx.user.id) return true;
      if (id && a.id === id) return false;
      if (internshipId && a.internship_id === internshipId) return false;
      return true;
    });
  });

  return NextResponse.json({ ok: true });
}
