import { NextResponse } from "next/server";
import { z } from "zod";

const ForgotSchema = z.object({ email: z.string().email() });

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = ForgotSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
  }
  console.log(`[Auth] Password reset link requested for ${parsed.data.email} (demo console log)`);
  return NextResponse.json({
    ok: true,
    message:
      "If an account exists for that email, a password reset link has been queued. (In local demo mode, check the server console.)",
  });
}
