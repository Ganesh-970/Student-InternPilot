import { NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import {
  computeProfileCompleteness,
  hashPassword,
  mutateDb,
  readDb,
  recomputeUserMatchesInDb,
} from "@/lib/db/local-store";
import { createDbSession } from "@/lib/auth";
import type { Profile, UserAccount } from "@/lib/types";

const SignupSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  full_name: z.string().min(1, "Please enter your name.").max(100),
  remember_me: z.boolean().optional().default(true),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = SignupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid signup details." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const existing = readDb().users.find((u) => u.email === email);
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists. Try signing in instead." },
        { status: 409 }
      );
    }

    const adminEmails = (process.env.ADMIN_EMAILS ?? "admin@internpilot.dev")
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    const role = adminEmails.includes(email) ? "admin" : "user";
    const userId = `usr_${crypto.randomUUID()}`;
    const now = new Date().toISOString();

    const user: UserAccount = {
      id: userId,
      email,
      password_hash: hashPassword(parsed.data.password),
      role,
      created_at: now,
    };

    const profile: Profile = {
      user_id: userId,
      email,
      full_name: parsed.data.full_name.trim(),
      role,
      college: "",
      degree: "",
      branch: "",
      study_year: "",
      grad_year: new Date().getFullYear() + 1,
      city: "",
      country: "",
      work_mode_pref: "any",
      paid_only: false,
      min_stipend: null,
      domains: [],
      skills: [],
      availability_start: null,
      duration_months: 3,
      hours_per_week: 40,
      profile_completeness: 0,
      onboarding_completed: false,
      alert_prefs: { email_digest: true, in_app: true, deadline_days_before: 5 },
      streak_days: 1,
      last_active_date: now.slice(0, 10),
      first_apply_celebrated: false,
      theme_pref: "dark",
      created_at: now,
      updated_at: now,
    };
    profile.profile_completeness = computeProfileCompleteness(profile, false);

    mutateDb((db) => {
      db.users.push(user);
      db.profiles.push(profile);
      recomputeUserMatchesInDb(db, userId);
      db.notifications.push({
        id: `notif_${crypto.randomUUID()}`,
        user_id: userId,
        title: "Welcome to Student-InternPilot!",
        body: "Complete your profile and upload a resume to unlock your personalized Top Picks.",
        type: "system",
        href: "/onboarding",
        read: false,
        created_at: now,
      });
    });

    await createDbSession(userId, parsed.data.remember_me, req.headers.get("user-agent") ?? undefined);

    return NextResponse.json({
      user: { id: user.id, email: user.email, role: user.role },
      profile,
      redirectTo: "/onboarding",
    });
  } catch (err) {
    console.error("Signup error:", err);
    return NextResponse.json({ error: "Unable to create account right now." }, { status: 500 });
  }
}
