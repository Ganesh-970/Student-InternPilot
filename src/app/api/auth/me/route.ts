import { NextResponse } from "next/server";
import { getSessionContext } from "@/lib/auth";
import { isSupabaseConfigured, readDb } from "@/lib/db/local-store";

export async function GET() {
  const ctx = await getSessionContext();
  if (!ctx) {
    return NextResponse.json({
      authenticated: false,
      user: null,
      profile: null,
      demoMode: !isSupabaseConfigured(),
    });
  }

  const db = readDb();
  const activeResume = db.resumes.find((r) => r.user_id === ctx.user.id && r.is_active) ?? null;
  const unreadNotifications = db.notifications.filter((n) => n.user_id === ctx.user.id && !n.read).length;

  return NextResponse.json({
    authenticated: true,
    user: ctx.user,
    profile: ctx.profile,
    hasResume: Boolean(activeResume),
    activeResume: activeResume
      ? {
          id: activeResume.id,
          version: activeResume.version,
          file_name: activeResume.file_name,
          ats_score: activeResume.ats_score,
          ats_tips: activeResume.ats_tips,
          parser_mode: activeResume.parser_mode,
          parsed_json: activeResume.parsed_json,
          updated_at: activeResume.updated_at,
        }
      : null,
    unreadNotifications,
    demoMode: !isSupabaseConfigured(),
  });
}
