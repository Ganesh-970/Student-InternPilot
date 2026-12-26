"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Download,
  ExternalLink,
  Kanban,
  StickyNote,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { APPLICATION_STAGES, type ApplicationStage } from "@/lib/config";
import { AppShell } from "@/components/app-shell";
import { useApp } from "@/components/providers";
import { CompanyAvatar, formatShortDate } from "@/components/ui-kit";
import type { ApplicationRecord, EnrichedInternship, MatchRecord } from "@/lib/types";
import { csvEscape } from "@/lib/utils";

interface TrackerItem extends ApplicationRecord {
  internship: EnrichedInternship;
  match: MatchRecord | null;
}

export default function TrackerPage() {
  const router = useRouter();
  const { user, loadingAuth } = useApp();
  const [apps, setApps] = useState<TrackerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [editing, setEditing] = useState<TrackerItem | null>(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [followUpDraft, setFollowUpDraft] = useState("");

  const loadApps = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/applications");
      if (res.ok) {
        const d = await res.json();
        setApps(d.applications ?? []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!loadingAuth && !user) {
      router.replace("/login");
      return;
    }
    if (user) loadApps();
  }, [loadingAuth, user, router]);

  const moveStage = async (appId: string, stage: ApplicationStage) => {
    setApps((prev) => prev.map((a) => (a.id === appId ? { ...a, stage } : a)));
    const res = await fetch("/api/applications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: appId, stage }),
    });
    if (res.ok) toast.success(`Moved to ${stage}`);
    else loadApps();
  };

  const deleteApp = async (appId: string) => {
    await fetch(`/api/applications?id=${encodeURIComponent(appId)}`, { method: "DELETE" });
    setApps((prev) => prev.filter((a) => a.id !== appId));
    toast.info("Removed from tracker");
  };

  const saveNotes = async () => {
    if (!editing) return;
    const res = await fetch("/api/applications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editing.id,
        notes: notesDraft,
        follow_up_at: followUpDraft || null,
      }),
    });
    if (res.ok) {
      toast.success("Notes saved");
      setEditing(null);
      loadApps();
    }
  };

  const exportCsv = () => {
    const headers = ["Company", "Role", "Stage", "Match Score", "Applied At", "Follow Up", "Official URL", "Notes"];
    const rows = apps.map((a) =>
      [
        a.internship.company.name,
        a.internship.title,
        a.stage,
        a.match?.score_0_to_5 ?? "",
        a.applied_at ?? "",
        a.follow_up_at ?? "",
        a.internship.apply_url,
        a.notes,
      ]
        .map(csvEscape)
        .join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `internpilot-applications-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Exported applications CSV");
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold flex items-center gap-2">
              <Kanban className="w-7 h-7 text-rose-400" />
              Application Tracker
            </h1>
            <p className="text-sm text-muted-foreground">
              Drag cards across stages, add interview notes, and export your pipeline to CSV.
            </p>
          </div>
          <button
            onClick={exportCsv}
            disabled={apps.length === 0}
            className="px-4 py-2.5 rounded-xl border border-border hover:bg-secondary text-xs font-semibold inline-flex items-center gap-2 self-start disabled:opacity-40"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>

        {/* Funnel Stats */}
        <div className="grid grid-cols-3 lg:grid-cols-6 gap-3">
          {APPLICATION_STAGES.map((st) => {
            const count = apps.filter((a) => a.stage === st.id).length;
            return (
              <div key={st.id} className="glass-panel rounded-2xl p-3.5 text-center">
                <div className={`text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full inline-block border ${st.badge}`}>
                  {st.label}
                </div>
                <div className="font-display text-2xl font-bold mt-2 tabular-nums">{count}</div>
              </div>
            );
          })}
        </div>

        {/* Kanban Board */}
        {loading ? (
          <div className="h-72 rounded-3xl skeleton-shimmer" />
        ) : (
          <div className="overflow-x-auto pb-4">
            <div className="grid grid-cols-6 gap-4 min-w-[1160px]">
              {APPLICATION_STAGES.map((stage) => {
                const colItems = apps.filter((a) => a.stage === stage.id);
                return (
                  <div
                    key={stage.id}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (draggingId) moveStage(draggingId, stage.id);
                      setDraggingId(null);
                    }}
                    className="rounded-2xl bg-card/45 border border-border/70 p-3 min-h-[380px] flex flex-col gap-3"
                  >
                    <div className="flex items-center justify-between px-1">
                      <span className="font-display font-semibold text-sm">{stage.label}</span>
                      <span className="text-xs rounded-full bg-secondary px-2 py-0.5 tabular-nums">
                        {colItems.length}
                      </span>
                    </div>

                    <div className="space-y-2.5 flex-1">
                      {colItems.map((item) => (
                        <div
                          key={item.id}
                          draggable
                          onDragStart={() => setDraggingId(item.id)}
                          className="glass-panel rounded-xl p-3.5 space-y-2.5 cursor-grab active:cursor-grabbing border border-border/80 hover:border-rose-500/45 transition"
                        >
                          <div className="flex items-start gap-2.5">
                            <CompanyAvatar name={item.internship.company.name} slug={item.internship.company.slug} size="sm" />
                            <div className="min-w-0">
                              <div className="text-[11px] text-muted-foreground truncate">
                                {item.internship.company.name}
                              </div>
                              <Link href={`/internships/${item.internship.id}`} className="text-xs font-semibold leading-snug hover:text-rose-300 line-clamp-2">
                                {item.internship.title}
                              </Link>
                            </div>
                          </div>

                          {item.internship.deadline && (
                            <div className="text-[10px] text-rose-300 inline-flex items-center gap-1">
                              <Calendar className="w-3 h-3" /> Last date: {formatShortDate(item.internship.deadline)}
                            </div>
                          )}

                          {item.follow_up_at && (
                            <div className="text-[10px] text-amber-300 inline-flex items-center gap-1">
                              <Calendar className="w-3 h-3" /> Follow-up: {item.follow_up_at}
                            </div>
                          )}

                          <div className="flex items-center justify-between pt-2 border-t border-border/60">
                            <select
                              aria-label="Move stage"
                              value={item.stage}
                              onChange={(e) => moveStage(item.id, e.target.value as ApplicationStage)}
                              className="bg-secondary/70 border border-border rounded-lg text-[10px] px-1.5 py-1 outline-none"
                            >
                              {APPLICATION_STAGES.map((st) => (
                                <option key={st.id} value={st.id}>{st.label}</option>
                              ))}
                            </select>
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => {
                                  setEditing(item);
                                  setNotesDraft(item.notes);
                                  setFollowUpDraft(item.follow_up_at ?? "");
                                }}
                                className="p-1 rounded hover:bg-secondary text-muted-foreground hover:text-foreground"
                                aria-label="Edit notes"
                              >
                                <StickyNote className="w-3.5 h-3.5" />
                              </button>
                              <a
                                href={item.internship.apply_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1 rounded hover:bg-secondary text-muted-foreground hover:text-foreground"
                                aria-label="Open official posting"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                              <button
                                onClick={() => deleteApp(item.id)}
                                className="p-1 rounded hover:bg-rose-500/20 text-muted-foreground hover:text-rose-300"
                                aria-label="Delete application"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}

                      {colItems.length === 0 && (
                        <div className="rounded-xl border border-dashed border-border/60 py-8 text-center text-[11px] text-muted-foreground">
                          Drop card here
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Notes Modal */}
        {editing && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setEditing(null)}>
            <div className="glass-panel rounded-3xl max-w-md w-full p-6 space-y-4 border border-border" onClick={(e) => e.stopPropagation()}>
              <div>
                <div className="text-xs text-muted-foreground">{editing.internship.company.name}</div>
                <h2 className="font-display font-bold text-lg">{editing.internship.title}</h2>
              </div>
              <label className="block space-y-1">
                <span className="text-xs font-medium text-muted-foreground">Follow-up reminder date</span>
                <input type="date" value={followUpDraft} onChange={(e) => setFollowUpDraft(e.target.value)} className="w-full h-10 px-3 rounded-xl bg-secondary/60 border border-border text-sm" />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-medium text-muted-foreground">Notes</span>
                <textarea rows={4} value={notesDraft} onChange={(e) => setNotesDraft(e.target.value)} placeholder="Recruiter contact, OA deadline, interview reflections..." className="w-full p-3 rounded-xl bg-secondary/60 border border-border text-sm outline-none focus:border-rose-500" />
              </label>
              <div className="flex justify-end gap-2">
                <button onClick={() => setEditing(null)} className="px-4 py-2 rounded-xl border border-border text-xs font-medium">Cancel</button>
                <button onClick={saveNotes} className="gradient-btn px-5 py-2 rounded-xl text-xs font-semibold">Save notes</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
