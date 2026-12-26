import { NextResponse } from "next/server";
import { getSessionContext } from "@/lib/auth";
import { runIngestionPipeline } from "../../../../../workers/ingest-core";

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");
  const isCronAuthorized = !secret || authHeader === `Bearer ${secret}`;
  const ctx = await getSessionContext();
  const isAdmin = ctx?.user.role === "admin";

  if (!isCronAuthorized && !isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const companySlug = new URL(req.url).searchParams.get("company") ?? undefined;
  const summary = await runIngestionPipeline({ companySlug });
  return NextResponse.json(summary);
}

export async function POST(req: Request) {
  const ctx = await getSessionContext();
  if (!ctx || ctx.user.role !== "admin") {
    return NextResponse.json({ error: "Admin role required" }, { status: 403 });
  }
  const body = (await req.json().catch(() => ({}))) as { companySlug?: string };
  const summary = await runIngestionPipeline({ companySlug: body.companySlug });
  return NextResponse.json(summary);
}
