"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  Bookmark,
  Calendar,
  CheckCheck,
  Download,
  Mail,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { DOMAINS } from "@/lib/config";
import { AppShell } from "@/components/app-shell";
import { useApp } from "@/components/providers";
import { InternshipCard } from "@/components/ui-kit";
import type { AlertRule, EnrichedInternship, NotificationItem } from "@/lib/types";
import { formatRelativeDate } from "@/lib/utils";

export default function SavedAndAlertsPage() {
  const router = useRouter();
  const { user, loadingAuth, refreshAuth } = useApp();
  const [saved, setSaved] = useState<Array<{ id: string; internship: EnrichedInternship }>>([]);
  const [alerts, setAlerts] = useState<AlertRule[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  // New alert rule form
  const [name, setName] = useState("");
  const [keyword, setKeyword] = useState("");
  const [domain, setDomain] = useState("");
  const [workMode, setWorkMode] = useState<"any" | "remote" | "hybrid" | "onsite">("any");
  const [paidOnly, setPaidOnly] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [sRes, aRes, nRes] = await Promise.all([
        fetch("/api/saved"),
        fetch("/api/alerts"),
        fetch("/api/notifications"),
      ]);
      if (sRes.ok) setSaved((await sRes.json()).saved ?? []);
      if (aRes.ok) setAlerts((await aRes.json()).alerts ?? []);
      if (nRes.ok) setNotifications((await nRes.json()).notifications ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!loadingAuth && !user) {
      router.replace("/login");
      return;
    }
    if (user) {
      loadAll();
      refreshAuth();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadingAuth, user, router]);

  const handleUnsave = async (internshipId: string) => {
    await fetch("/api/saved", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ internship_id: internshipId }),
    });
    setSaved((prev) => prev.filter((s) => s.internship.id !== internshipId));
    toast.info("Removed from saved list");
  };

  const createAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/alerts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        keyword,
        domains: domain ? [domain] : [],
        work_mode: workMode,
        paid_only: paidOnly,
        frequency: "weekly",
      }),
    });
    if (!res.ok) {
      toast.error("Please enter a valid alert name");
      return;
    }
    setName("");
    setKeyword("");
    setDomain("");
    toast.success("Alert rule created!");
    await loadAll();
    await refreshAuth();
  };

  const deleteAlert = async (id: string) => {
    await fetch(`/api/alerts?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    setAlerts((prev) => prev.filter((a) => a.id !== id));
    toast.info("Alert deleted");
  };

  const triggerDigest = async () => {
    const res = await fetch("/api/alerts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "send_digest" }),
    });
    const d = await res.json();
    if (res.ok) {
      toast.success(`Weekly digest triggered (${d.delivery === "resend" ? "Resend email" : "Console log fallback"})`);
      await loadAll();
      await refreshAuth();
    }
  };

  const markAllRead = async () => {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ all: true }),
    });
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    await refreshAuth();
  };

  const deadlineItems = saved
    .map((s) => s.internship)
    .filter((i) => i.deadline)
    .sort((a, b) => new Date(a.deadline!).getTime() - new Date(b.deadline!).getTime());

  const exportIcs = () => {
    const events = deadlineItems.map((item) => {
      const dateCompact = item.deadline!.replace(/-/g, "");
      return [
        "BEGIN:VEVENT",
        `UID:${item.id}@internpilot`,
        `DTSTART;VALUE=DATE:${dateCompact}`,
        `DTEND;VALUE=DATE:${dateCompact}`,
        `SUMMARY:Deadline: ${item.title} @ ${item.company.name}`,
        `DESCRIPTION:Apply on official site: ${item.apply_url}`,
        "END:VEVENT",
      ].join("\r\n");
    });
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Student-InternPilot//Deadlines//EN",
      ...events,
      "END:VCALENDAR",
    ].join("\r\n");
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "internpilot-deadlines.ics";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Downloaded .ics deadline calendar!");
  };

  return (
    <AppShell>
      <div className="space-y-10">
        {/* Saved Jobs */}
        <section className="space-y-4">
          <div>
            <h1 className="font-display text-3xl font-bold flex items-center gap-2">
              <Bookmark className="w-7 h-7 text-rose-400" />
              Saved Internships ({saved.length})
            </h1>
            <p className="text-sm text-muted-foreground">Shortlisted roles, custom alert rules, notifications, and deadline calendar.</p>
          </div>
          {loading ? (
            <div className="h-40 rounded-3xl skeleton-shimmer" />
          ) : saved.length > 0 ? (
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
              {saved.map((s) => (
                <InternshipCard key={s.id} item={s.internship} onSaveToggle={handleUnsave} />
              ))}
            </div>
          ) : (
            <div className="glass-panel rounded-3xl p-8 text-center space-y-2 border border-border/70">
              <Bookmark className="w-7 h-7 text-muted-foreground mx-auto" />
              <div className="font-display font-semibold text-sm">No saved internships yet</div>
              <p className="text-xs text-muted-foreground">
                Click Save on any card in Dashboard or Explore to shortlist roles and track their deadlines here.
              </p>
            </div>
          )}
        </section>

        {/* Alerts & Digest */}
        <section className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 glass-panel rounded-3xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold flex items-center gap-2">
                <Bell className="w-5 h-5 text-rose-400" />
                Alert Rules
              </h2>
              <button onClick={triggerDigest} className="px-3 py-1.5 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-300 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-rose-500/25">
                <Mail className="w-3.5 h-3.5" /> Send test digest
              </button>
            </div>

            <form onSubmit={createAlert} className="space-y-3 p-4 rounded-2xl bg-secondary/40 border border-border">
              <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Alert name (e.g. Paid AI Internships)" className="w-full h-10 px-3 rounded-xl bg-background/60 border border-border text-xs outline-none" />
              <div className="grid grid-cols-2 gap-2">
                <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Keyword (e.g. PyTorch)" className="h-9 px-3 rounded-xl bg-background/60 border border-border text-xs outline-none" />
                <select value={domain} onChange={(e) => setDomain(e.target.value)} className="h-9 px-2.5 py-0 leading-normal rounded-xl bg-background/60 border border-border text-xs outline-none">
                  <option value="">Any domain</option>
                  {DOMAINS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 text-xs">
                  <select value={workMode} onChange={(e) => setWorkMode(e.target.value as typeof workMode)} className="h-8 px-2 py-0 leading-normal rounded-lg bg-background/60 border border-border text-xs">
                    <option value="any">Any mode</option>
                    <option value="remote">Remote</option>
                    <option value="hybrid">Hybrid</option>
                    <option value="onsite">Onsite</option>
                  </select>
                  <label className="inline-flex items-center gap-1.5 text-muted-foreground">
                    <input type="checkbox" checked={paidOnly} onChange={(e) => setPaidOnly(e.target.checked)} className="accent-rose-500" />
                    Paid only
                  </label>
                </div>
                <button type="submit" className="gradient-btn px-3.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1">
                  <Plus className="w-3.5 h-3.5" /> Add rule
                </button>
              </div>
            </form>

            <div className="space-y-2.5">
              {alerts.map((a) => (
                <div key={a.id} className="rounded-2xl bg-secondary/40 border border-border p-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate">{a.name}</div>
                    <div className="text-[11px] text-muted-foreground">
                      {[a.keyword, ...a.domains, a.work_mode !== "any" ? a.work_mode : "", a.paid_only ? "Paid only" : ""]
                        .filter(Boolean)
                        .join(" · ") || "All live internships"}
                    </div>
                  </div>
                  <button onClick={() => deleteAlert(a.id)} className="p-2 rounded-xl hover:bg-rose-500/20 text-muted-foreground hover:text-rose-300" aria-label="Delete alert">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Notifications */}
          <div id="notifications" className="lg:col-span-6 glass-panel rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">Notifications</h2>
              <button onClick={markAllRead} className="text-xs text-rose-400 hover:underline inline-flex items-center gap-1">
                <CheckCheck className="w-3.5 h-3.5" /> Mark all read
              </button>
            </div>
            <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
              {notifications.length > 0 ? (
                notifications.map((n) => (
                  <div key={n.id} className={`rounded-2xl p-3.5 border text-xs space-y-1 ${n.read ? "bg-secondary/25 border-border/60" : "bg-rose-500/10 border-rose-500/35"}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-foreground">{n.title}</span>
                      <span className="text-[10px] text-muted-foreground shrink-0">{formatRelativeDate(n.created_at)}</span>
                    </div>
                    <p className="text-muted-foreground">{n.body}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No notifications yet.</p>
              )}
            </div>
          </div>
        </section>

        {/* Deadline Calendar */}
        <section id="calendar" className="glass-panel rounded-3xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold flex items-center gap-2">
              <Calendar className="w-5 h-5 text-amber-400" />
              Saved Deadline Calendar
            </h2>
            <button onClick={exportIcs} disabled={deadlineItems.length === 0} className="px-4 py-2 rounded-xl border border-border hover:bg-secondary text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-40">
              <Download className="w-4 h-4" /> Export .ics
            </button>
          </div>
          {deadlineItems.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {deadlineItems.map((i) => (
                <div key={i.id} className="rounded-2xl bg-secondary/45 border border-border p-4 space-y-1">
                  <div className="text-xs font-bold text-amber-300">{i.deadline}</div>
                  <div className="font-semibold text-sm truncate">{i.title}</div>
                  <div className="text-xs text-muted-foreground">{i.company.name}</div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Save internships with deadlines to populate your calendar and export .ics reminders.</p>
          )}
        </section>
      </div>
    </AppShell>
  );
}
