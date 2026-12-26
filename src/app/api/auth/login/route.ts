import { NextResponse } from "next/server";
import { z } from "zod";
import { readDb, verifyPassword } from "@/lib/db/local-store";
import { createDbSession } from "@/lib/auth";

const LoginSchema = z.object({
  email: z.string().email("Please enter a valid email."),
  password: z.string().min(1, "Please enter your password."),
  remember_me: z.boolean().optional().default(true),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid login details." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const db = readDb();
    const user = db.users.find((u) => u.email === email);
    if (!user || !verifyPassword(parsed.data.password, user.password_hash)) {
      return NextResponse.json(
        { error: "Incorrect email or password. Please try again." },
        { status: 401 }
      );
    }

    const profile = db.profiles.find((p) => p.user_id === user.id);
    await createDbSession(user.id, parsed.data.remember_me, req.headers.get("user-agent") ?? undefined);

    return NextResponse.json({
      user: { id: user.id, email: user.email, role: user.role },
      profile,
      redirectTo: profile?.onboarding_completed ? "/dashboard" : "/onboarding",
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Unable to sign in right now." }, { status: 500 });
  }
}
