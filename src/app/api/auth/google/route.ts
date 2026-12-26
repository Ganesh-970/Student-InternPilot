import { NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { createDbSession } from "@/lib/auth";
import {
  computeProfileCompleteness,
  hashPassword,
  mutateDb,
  readDb,
  recomputeUserMatchesInDb,
} from "@/lib/db/local-store";
import type { Profile, UserAccount } from "@/lib/types";

const GoogleSignInSchema = z.object({
  email: z.string().email("Please enter a valid Google email address."),
  full_name: z.string().min(1).max(100),
});

// Handles Google Sign-In smoothly:
// - When Supabase Auth env vars are configured, client triggers real Supabase Google OAuth
// - When running locally without Supabase keys, creates/signs in a persistent DB-backed account
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = GoogleSignInSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid Google account info." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const fullName = parsed.data.full_name.trim();
    const db = readDb();
    let user = db.users.find((u) => u.email === email);
    let profile = user ? db.profiles.find((p) => p.user_id === user!.id) : undefined;
    let isNew = false;

    if (!user) {
      isNew = true;
      const now = new Date().toISOString();
      const userId = `usr_g_${crypto.randomUUID()}`;
      const newUser: UserAccount = {
        id: userId,
        email,
        password_hash: hashPassword(crypto.randomBytes(24).toString("hex")),
        role: "user",
        created_at: now,
      };
      const newProfile: Profile = {
        user_id: userId,
        email,
        full_name: fullName,
        role: "user",
        college: "",
        degree: "",
        branch: "",
        study_year: "",
        grad_year: new Date().getFullYear() + 1,
        city: "",
        state: "",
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
      newProfile.profile_completeness = computeProfileCompleteness(newProfile, false);

      mutateDb((d) => {
        d.users.push(newUser);
        d.profiles.push(newProfile);
        recomputeUserMatchesInDb(d, userId);
        d.notifications.push({
          id: `notif_${crypto.randomUUID()}`,
          user_id: userId,
          title: "Signed in with Google!",
          body: "Select your country & state and upload your resume to unlock /5 match scores.",
          type: "system",
          href: "/onboarding",
          read: false,
          created_at: now,
        });
      });
      user = newUser;
      profile = newProfile;
    }

    await createDbSession(user.id, true, req.headers.get("user-agent") ?? undefined);

    return NextResponse.json({
      user: { id: user.id, email: user.email, role: user.role },
      profile,
      isNew,
      redirectTo: profile?.onboarding_completed ? "/dashboard" : "/onboarding",
    });
  } catch (err) {
    console.error("Google sign-in error:", err);
    return NextResponse.json({ error: "Unable to sign in with Google right now." }, { status: 500 });
  }
}
