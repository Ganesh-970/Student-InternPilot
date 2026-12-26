import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionContext } from "@/lib/auth";
import { mutateDb, readDb } from "@/lib/db/local-store";

const CompanyCreateSchema = z.object({
  name: z.string().min(2).max(80),
  ats_type: z.enum(["greenhouse", "lever", "ashby", "smartrecruiters"]),
  board_token: z.string().min(2).max(100),
  official_domain: z.string().min(3).max(120),
  description: z.string().max(300).optional().default(""),
});

async function requireAdmin() {
  const ctx = await getSessionContext();
  if (!ctx) return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  if (ctx.user.role !== "admin") {
    return { error: NextResponse.json({ error: "Admin role required" }, { status: 403 }) };
  }
  return { ctx };
}

export async function GET() {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const db = readDb();
  const liveCount = db.internships.filter((i) => i.status === "live").length;
  const closedCount = db.internships.filter((i) => i.status === "closed").length;
  const demoSeedCount = db.internships.filter((i) => i.is_demo_seed).length;

  return NextResponse.json({
    companies: db.companies.map((c) => ({
      ...c,
      live_count: db.internships.filter((i) => i.company_id === c.id && i.status === "live").length,
    })),
    ingestRuns: db.ingest_runs.slice(0, 40),
    featureFlags: db.feature_flags,
    stats: {
      totalCompanies: db.companies.length,
      enabledCompanies: db.companies.filter((c) => c.enabled).length,
      deadCompanies: db.companies.filter((c) => c.health === "dead").length,
      liveInternships: liveCount,
      closedInternships: closedCount,
      demoSeedCount,
      totalUsers: db.users.length,
      schemaVersion: db.schema_version,
      migrationsApplied: db.migrations_applied,
    },
  });
}

export async function POST(req: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const parsed = CompanyCreateSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid company" }, { status: 400 });
  }

  const slug = parsed.data.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const company = mutateDb((db) => {
    const exists = db.companies.some(
      (c) => c.ats_type === parsed.data.ats_type && c.board_token.toLowerCase() === parsed.data.board_token.toLowerCase()
    );
    if (exists) return null;

    const record = {
      id: `co_${slug}_${Date.now()}`,
      slug,
      name: parsed.data.name.trim(),
      logo_url: null,
      ats_type: parsed.data.ats_type,
      board_token: parsed.data.board_token.trim(),
      official_domain: parsed.data.official_domain.trim(),
      description: parsed.data.description,
      enabled: true,
      last_sync: null,
      health: "unknown" as const,
      health_message: "Pending first ingestion check",
      consecutive_failures: 0,
      created_at: new Date().toISOString(),
    };
    db.companies.push(record);
    return record;
  });

  if (!company) return NextResponse.json({ error: "Company ATS board already exists" }, { status: 409 });
  return NextResponse.json({ company });
}

export async function PATCH(req: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const body = (await req.json()) as {
    type: "company" | "flag";
    id?: string;
    enabled?: boolean;
    key?: string;
  };

  if (body.type === "flag" && body.key !== undefined && typeof body.enabled === "boolean") {
    mutateDb((db) => {
      const f = db.feature_flags.find((x) => x.key === body.key);
      if (f) {
        f.enabled = body.enabled!;
        f.updated_at = new Date().toISOString();
      }
    });
    return NextResponse.json({ ok: true });
  }

  if (body.type === "company" && body.id && typeof body.enabled === "boolean") {
    mutateDb((db) => {
      const c = db.companies.find((x) => x.id === body.id);
      if (c) c.enabled = body.enabled!;
    });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Invalid update" }, { status: 400 });
}

export async function DELETE(req: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  mutateDb((db) => {
    db.companies = db.companies.filter((c) => c.id !== id);
  });
  return NextResponse.json({ ok: true });
}
