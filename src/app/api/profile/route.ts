import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionContext, destroyCurrentSession } from "@/lib/auth";
import {
  computeProfileCompleteness,
  mutateDb,
  readDb,
  recomputeUserMatchesInDb,
} from "@/lib/db/local-store";

const ProfileUpdateSchema = z.object({
  full_name: z.string().max(120).optional(),
  college: z.string().max(160).optional(),
  degree: z.string().max(100).optional(),
  branch: z.string().max(120).optional(),
  study_year: z.string().max(40).optional(),
  grad_year: z.number().int().min(2015).max(2035).nullable().optional(),
  city: z.string().max(80).optional(),
  state: z.string().max(80).optional(),
  country: z.string().max(80).optional(),
  work_mode_pref: z.enum(["remote", "hybrid", "onsite", "any"]).optional(),
  paid_only: z.boolean().optional(),
  min_stipend: z.number().min(0).max(1000000).nullable().optional(),
  domains: z.array(z.string()).optional(),
  skills: z.array(z.string()).optional(),
  availability_start: z.string().nullable().optional(),
  duration_months: z.number().int().min(1).max(24).nullable().optional(),
  hours_per_week: z.number().int().min(5).max(60).nullable().optional(),
  onboarding_completed: z.boolean().optional(),
  theme_pref: z.enum(["dark", "light"]).optional(),
  alert_prefs: z
    .object({
      email_digest: z.boolean(),
      in_app: z.boolean(),
      deadline_days_before: z.number().int().min(1).max(30),
    })
    .optional(),
});

export async function GET() {
  const ctx = await getSessionContext();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ profile: ctx.profile });
}

export async function PUT(req: Request) {
  const ctx = await getSessionContext();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = ProfileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid profile data." },
      { status: 400 }
    );
  }

  const updated = mutateDb((db) => {
    const profile = db.profiles.find((p) => p.user_id === ctx.user.id);
    if (!profile) return null;

    Object.assign(profile, parsed.data);
    profile.updated_at = new Date().toISOString();
    const hasResume = db.resumes.some((r) => r.user_id === ctx.user.id && r.is_active);
    profile.profile_completeness = computeProfileCompleteness(profile, hasResume);

    const matches = recomputeUserMatchesInDb(db, ctx.user.id);
    return { profile, matchCount: matches.length };
  });

  if (!updated) return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  return NextResponse.json(updated);
}

// GDPR-style delete account
export async function DELETE() {
  const ctx = await getSessionContext();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  mutateDb((db) => {
    const uid = ctx.user.id;
    db.users = db.users.filter((u) => u.id !== uid);
    db.sessions = db.sessions.filter((s) => s.user_id !== uid);
    db.profiles = db.profiles.filter((p) => p.user_id !== uid);
    db.resumes = db.resumes.filter((r) => r.user_id !== uid);
    db.matches = db.matches.filter((m) => m.user_id !== uid);
    db.applications = db.applications.filter((a) => a.user_id !== uid);
    db.saved_jobs = db.saved_jobs.filter((s) => s.user_id !== uid);
    db.alerts = db.alerts.filter((a) => a.user_id !== uid);
    db.notifications = db.notifications.filter((n) => n.user_id !== uid);
  });
  await destroyCurrentSession();

  return NextResponse.json({ ok: true });
}
