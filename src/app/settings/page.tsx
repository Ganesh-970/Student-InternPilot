"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Download,
  FileUp,
  History,
  Save,
  Settings,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { DOMAINS, STUDY_YEARS, WORK_MODES } from "@/lib/config";
import { ALL_COUNTRY_NAMES, getStatesForCountry } from "@/lib/countries";
import { AppShell } from "@/components/app-shell";
import { useApp } from "@/components/providers";
import type { ResumeRecord } from "@/lib/types";
import { formatRelativeDate } from "@/lib/utils";

export default function SettingsPage() {
  const router = useRouter();
  const { user, profile, loadingAuth, refreshAuth, theme, toggleTheme } = useApp();
  const [resumes, setResumes] = useState<Array<Omit<ResumeRecord, "embedding">>>([]);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [fullName, setFullName] = useState("");
  const [college, setCollege] = useState("");
  const [degree, setDegree] = useState("");
  const [branch, setBranch] = useState("");
  const [studyYear, setStudyYear] = useState("3rd Year");
  const [gradYear, setGradYear] = useState(2027);
  const [regionState, setRegionState] = useState("");
  const [country, setCountry] = useState("");
  const [workMode, setWorkMode] = useState<"any" | "remote" | "hybrid" | "onsite">("any");
  const [paidOnly, setPaidOnly] = useState(false);
  const [domains, setDomains] = useState<string[]>([]);
  const [skillsText, setSkillsText] = useState("");

  const loadHistory = async () => {
    const res = await fetch("/api/resume/history");
    if (res.ok) setResumes((await res.json()).resumes ?? []);
  };

  useEffect(() => {
    if (!loadingAuth && !user) {
      router.replace("/login");
      return;
    }
    if (profile) {
      setFullName(profile.full_name);
      setCollege(profile.college);
      setDegree(profile.degree);
      setBranch(profile.branch);
      setStudyYear(profile.study_year || "3rd Year");
      setGradYear(profile.grad_year ?? 2027);
      setRegionState(profile.state ?? "");
      setCountry(profile.country);
      setWorkMode(profile.work_mode_pref);
      setPaidOnly(profile.paid_only);
      setDomains(profile.domains ?? []);
      setSkillsText((profile.skills ?? []).join(", "));
      loadHistory();
    }
  }, [loadingAuth, user, profile, router]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const skills = skillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          college,
          degree,
          branch,
          study_year: studyYear,
          grad_year: Number(gradYear),
          state: regionState,
          country,
          work_mode_pref: workMode,
          paid_only: paidOnly,
          domains,
          skills,
        }),
      });
      if (res.ok) {
        await refreshAuth();
        toast.success("Profile updated & match scores recomputed!");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/resume/upload", { method: "POST", body: fd });
      const d = await res.json();
      if (!res.ok) {
        toast.error(d.error ?? "Upload failed");
        return;
      }
      toast.success(`Uploaded v${d.resume.version} — ${d.recommendedCount} matching internships!`);
      await refreshAuth();
      await loadHistory();
    } finally {
      setUploading(false);
    }
  };

  const restoreVersion = async (id: string) => {
    const res = await fetch("/api/resume/history", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resume_id: id }),
    });
    if (res.ok) {
      toast.success("Active resume switched & matches recomputed!");
      await refreshAuth();
      await loadHistory();
    }
  };

  const deleteAccount = async () => {
    if (!window.confirm("Permanently delete your account and all saved data? This cannot be undone.")) return;
    const res = await fetch("/api/profile", { method: "DELETE" });
    if (res.ok) {
      await refreshAuth();
      toast.success("Account permanently deleted");
      router.push("/");
    }
  };

  const active = resumes.find((r) => r.is_active) ?? resumes[0];

  return (
    <AppShell>
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <h1 className="font-display text-3xl font-bold flex items-center gap-2">
            <Settings className="w-7 h-7 text-rose-400" />
            Profile, Resume & Settings
          </h1>
          <p className="text-sm text-muted-foreground">
            Updating your profile or resume automatically recomputes all /5 match scores.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Profile Form */}
          <form onSubmit={handleSave} className="lg:col-span-7 glass-panel rounded-3xl p-6 space-y-4">
            <h2 className="font-display text-xl font-bold">Student Profile</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <label className="space-y-1 text-xs">
                <span className="text-muted-foreground">Full name</span>
                <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full h-10 px-3 rounded-xl bg-secondary/60 border border-border" />
              </label>
              <label className="space-y-1 text-xs">
                <span className="text-muted-foreground">College</span>
                <input value={college} onChange={(e) => setCollege(e.target.value)} className="w-full h-10 px-3 rounded-xl bg-secondary/60 border border-border" />
              </label>
              <label className="space-y-1 text-xs">
                <span className="text-muted-foreground">Degree</span>
                <input value={degree} onChange={(e) => setDegree(e.target.value)} className="w-full h-10 px-3 rounded-xl bg-secondary/60 border border-border" />
              </label>
              <label className="space-y-1 text-xs">
                <span className="text-muted-foreground">Branch</span>
                <input value={branch} onChange={(e) => setBranch(e.target.value)} className="w-full h-10 px-3 rounded-xl bg-secondary/60 border border-border" />
              </label>
              <label className="space-y-1 text-xs">
                <span className="text-muted-foreground">Study year</span>
                <select value={studyYear} onChange={(e) => setStudyYear(e.target.value)} className="w-full h-10 px-3 rounded-xl bg-secondary/60 border border-border">
                  {STUDY_YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
                </select>
              </label>
              <label className="space-y-1 text-xs">
                <span className="text-muted-foreground">Graduation year</span>
                <input type="number" value={gradYear} onChange={(e) => setGradYear(Number(e.target.value))} className="w-full h-10 px-3 rounded-xl bg-secondary/60 border border-border" />
              </label>
              <label className="space-y-1 text-xs">
                <span className="text-muted-foreground">Country</span>
                <input value="India" disabled className="w-full h-10 px-3 rounded-xl bg-secondary/40 border border-border text-rose-300 font-medium cursor-not-allowed" />
              </label>
              <label className="space-y-1 text-xs">
                <span className="text-muted-foreground">State / UT (India)</span>
                <select value={regionState} onChange={(e) => setRegionState(e.target.value)} className="w-full h-10 px-3 rounded-xl bg-secondary border border-border">
                  <option value="">All India</option>
                  {getStatesForCountry("India").map((st) => <option key={st} value={st}>{st}</option>)}
                </select>
              </label>
              <label className="space-y-1 text-xs">
                <span className="text-muted-foreground">Work mode</span>
                <select value={workMode} onChange={(e) => setWorkMode(e.target.value as typeof workMode)} className="w-full h-10 px-3 rounded-xl bg-secondary/60 border border-border capitalize">
                  {WORK_MODES.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </label>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs text-muted-foreground">Domains</span>
              <div className="flex flex-wrap gap-1.5">
                {DOMAINS.map((d) => {
                  const on = domains.includes(d);
                  return (
                    <button
                      type="button"
                      key={d}
                      onClick={() => setDomains((prev) => (on ? prev.filter((x) => x !== d) : [...prev, d]))}
                      className={`px-2.5 py-1 rounded-full text-[11px] border transition ${on ? "bg-rose-500/20 border-rose-500/50 text-rose-200" : "border-border text-muted-foreground"}`}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="block space-y-1 text-xs">
              <span className="text-muted-foreground">Skills (comma separated)</span>
              <textarea rows={2} value={skillsText} onChange={(e) => setSkillsText(e.target.value)} className="w-full p-3 rounded-xl bg-secondary/60 border border-border outline-none" />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-secondary/40 border border-border text-xs cursor-pointer">
              <span>Paid internships only (hide unpaid roles from recommendations)</span>
              <input type="checkbox" checked={paidOnly} onChange={(e) => setPaidOnly(e.target.checked)} className="accent-rose-500 w-4 h-4" />
            </label>

            <button type="submit" disabled={saving} className="gradient-btn px-6 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2">
              <Save className="w-4 h-4" /> {saving ? "Saving..." : "Save & recompute matches"}
            </button>
          </form>

          {/* Resume & ATS Score */}
          <div className="lg:col-span-5 space-y-5">
            <div className="glass-panel rounded-3xl p-6 space-y-4">
              <h2 className="font-display text-xl font-bold flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-rose-400" />
                Resume & ATS Score
              </h2>

              <label className="block rounded-2xl border-2 border-dashed border-rose-500/40 bg-rose-500/5 hover:bg-rose-500/10 p-5 text-center cursor-pointer transition">
                <input
                  type="file"
                  accept=".pdf,.docx,.txt"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUpload(f);
                  }}
                />
                <FileUp className="w-6 h-6 text-rose-400 mx-auto mb-1.5" />
                <div className="text-xs font-semibold">
                  {uploading ? "Parsing resume..." : "Upload new resume version (PDF / DOCX / TXT)"}
                </div>
              </label>

              {active && (
                <div className="space-y-3">
                  <div className="rounded-2xl bg-secondary/50 p-4 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-semibold truncate">{active.file_name}</div>
                      <div className="text-[11px] text-muted-foreground">v{active.version} · parser: {active.parser_mode}</div>
                    </div>
                    <div className="font-display text-2xl font-bold gradient-text tabular-nums">
                      {active.ats_score}
                    </div>
                  </div>
                  {active.ats_tips?.length > 0 && (
                    <ul className="space-y-1.5 text-xs text-muted-foreground">
                      {active.ats_tips.map((tip, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-amber-400">•</span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {resumes.length > 0 && (
                <div className="pt-3 border-t border-border/60 space-y-2">
                  <div className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5" /> Version history ({resumes.length})
                  </div>
                  {resumes.map((r) => (
                    <div key={r.id} className="flex items-center justify-between text-xs p-2 rounded-xl bg-secondary/35">
                      <span className="truncate">v{r.version} · {r.file_name} ({formatRelativeDate(r.created_at)})</span>
                      {r.is_active ? (
                        <span className="text-emerald-400 inline-flex items-center gap-1 shrink-0"><CheckCircle2 className="w-3 h-3" /> Active</span>
                      ) : (
                        <button onClick={() => restoreVersion(r.id)} className="text-rose-400 hover:underline shrink-0">Use</button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Preferences & Privacy */}
            <div className="glass-panel rounded-3xl p-6 space-y-3">
              <h2 className="font-display text-lg font-bold">Theme & Data Privacy</h2>
              <button onClick={toggleTheme} className="w-full py-2.5 px-4 rounded-xl border border-border hover:bg-secondary text-xs font-medium text-left">
                Current theme: <strong className="capitalize">{theme}</strong> (click to switch)
              </button>
              <a href="/api/profile/export" className="w-full py-2.5 px-4 rounded-xl border border-border hover:bg-secondary text-xs font-medium inline-flex items-center gap-2">
                <Download className="w-4 h-4" /> Export my data (JSON)
              </a>
              <button onClick={deleteAccount} className="w-full py-2.5 px-4 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-300 hover:bg-rose-500/25 text-xs font-semibold inline-flex items-center gap-2">
                <Trash2 className="w-4 h-4" /> Delete account permanently
              </button>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
