import { NextResponse } from "next/server";
import { getSessionContext } from "@/lib/auth";
import { readDb } from "@/lib/db/local-store";

export async function GET() {
  const ctx = await getSessionContext();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = readDb();
  const uid = ctx.user.id;
  const exportPayload = {
    exported_at: new Date().toISOString(),
    profile: db.profiles.find((p) => p.user_id === uid) ?? null,
    resumes: db.resumes
      .filter((r) => r.user_id === uid)
      .map(({ embedding: _e, ...rest }) => rest),
    applications: db.applications.filter((a) => a.user_id === uid),
    saved_jobs: db.saved_jobs.filter((s) => s.user_id === uid),
    alerts: db.alerts.filter((a) => a.user_id === uid),
    notifications: db.notifications.filter((n) => n.user_id === uid),
  };

  return new NextResponse(JSON.stringify(exportPayload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="internpilot-my-data-${new Date().toISOString().slice(0, 10)}.json"`,
    },
  });
}
