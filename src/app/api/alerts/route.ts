import { NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { getSessionContext } from "@/lib/auth";
import { mutateDb, readDb } from "@/lib/db/local-store";

const AlertSchema = z.object({
  name: z.string().min(2).max(100),
  keyword: z.string().max(80).default(""),
  domains: z.array(z.string()).default([]),
  paid_only: z.boolean().default(false),
  location: z.string().max(80).default(""),
  work_mode: z.enum(["any", "remote", "hybrid", "onsite"]).default("any"),
  frequency: z.enum(["instant", "daily", "weekly"]).default("weekly"),
});

export async function GET() {
  const ctx = await getSessionContext();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = readDb();
  const alerts = db.alerts.filter((a) => a.user_id === ctx.user.id);
  return NextResponse.json({ alerts });
}

export async function POST(req: Request) {
  const ctx = await getSessionContext();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();

  // Trigger weekly email digest preview
  if (body.action === "send_digest") {
    const db = readDb();
    const userMatches = db.matches
      .filter((m) => m.user_id === ctx.user.id && m.eligibility_passed)
      .sort((a, b) => b.score_0_to_5 - a.score_0_to_5)
      .slice(0, 5);
    const lines = userMatches.map((m) => {
      const job = db.internships.find((i) => i.id === m.internship_id);
      return `• ${job?.title ?? "Internship"} (${m.score_0_to_5}/5)`;
    });
    const subject = `Your Weekly Internship Digest — ${userMatches.length} top matches`;
    const preview = lines.join("\n") || "No matching internships found yet.";
    let delivery = "console_log";

    if (process.env.RESEND_API_KEY) {
      try {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: process.env.EMAIL_FROM || "Student-InternPilot <onboarding@resend.dev>",
            to: ctx.profile.email,
            subject,
            text: preview,
          }),
        });
        if (res.ok) delivery = "resend";
      } catch {
        // Console log fallback
      }
    }

    if (delivery === "console_log") {
      console.log(`[Email Digest -> ${ctx.profile.email}] ${subject}\n${preview}`);
    }

    mutateDb((d) => {
      d.email_logs.unshift({
        id: `mail_${crypto.randomUUID()}`,
        to: ctx.profile.email,
        subject,
        preview,
        sent_at: new Date().toISOString(),
      });
      d.notifications.unshift({
        id: `notif_${crypto.randomUUID()}`,
        user_id: ctx.user.id,
        title: `Digest sent (${delivery === "resend" ? "Resend" : "Dev console preview"})`,
        body: `Included ${userMatches.length} personalized internships matching your alert rules.`,
        type: "alert",
        href: "/saved",
        read: false,
        created_at: new Date().toISOString(),
      });
    });

    return NextResponse.json({ ok: true, delivery, subject, preview });
  }

  const parsed = AlertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid alert rule" }, { status: 400 });
  }

  const created = mutateDb((db) => {
    const alert = {
      id: `alert_${crypto.randomUUID()}`,
      user_id: ctx.user.id,
      ...parsed.data,
      enabled: true,
      last_sent_at: null,
      created_at: new Date().toISOString(),
    };
    db.alerts.push(alert);

    const matchingCount = db.internships.filter((i) => {
      if (i.status !== "live") return false;
      if (alert.paid_only && i.paid === false) return false;
      if (alert.work_mode !== "any" && i.work_mode !== alert.work_mode) return false;
      if (alert.domains.length && !alert.domains.includes(i.domain)) return false;
      if (alert.keyword && !`${i.title} ${i.skills_extracted.join(" ")}`.toLowerCase().includes(alert.keyword.toLowerCase())) return false;
      return true;
    }).length;

    db.notifications.unshift({
      id: `notif_${crypto.randomUUID()}`,
      user_id: ctx.user.id,
      title: `Alert created: ${alert.name}`,
      body: `Currently matches ${matchingCount} live internship${matchingCount === 1 ? "" : "s"}.`,
      type: "alert",
      href: "/saved",
      read: false,
      created_at: new Date().toISOString(),
    });

    return alert;
  });

  return NextResponse.json({ alert: created });
}

export async function DELETE(req: Request) {
  const ctx = await getSessionContext();
  if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = new URL(req.url).searchParams.get("id");
  mutateDb((db) => {
    db.alerts = db.alerts.filter((a) => !(a.user_id === ctx.user.id && a.id === id));
  });
  return NextResponse.json({ ok: true });
}
