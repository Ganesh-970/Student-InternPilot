import { NextResponse } from "next/server";
import { getSessionContext } from "@/lib/auth";
import { mutateDb, readDb } from "@/lib/db/local-store";

export async function GET() {
  const ctx = await getSessionContext();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const notifications = readDb()
    .notifications.filter((n) => n.user_id === ctx.user.id)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 30);

  return NextResponse.json({ notifications });
}

export async function PATCH(req: Request) {
  const ctx = await getSessionContext();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id, all } = (await req.json()) as { id?: string; all?: boolean };
  mutateDb((db) => {
    for (const n of db.notifications) {
      if (n.user_id !== ctx.user.id) continue;
      if (all || n.id === id) n.read = true;
    }
  });
  return NextResponse.json({ ok: true });
}
