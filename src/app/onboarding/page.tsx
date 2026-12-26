"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileUp,
  Plus,
  Sparkles,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { DOMAINS, SKILL_CATALOG, STUDY_YEARS, WORK_MODES } from "@/lib/config";
import { ALL_COUNTRY_NAMES, getStatesForCountry } from "@/lib/countries";
import { AppShell } from "@/components/app-shell";
import { useApp } from "@/components/providers";

const STEPS = [
  { id: 1, title: "About you", desc: "Name & university details" },
  { id: 2, title: "Study & location", desc: "Year, graduation & region" },
  { id: 3, title: "Preferences", desc: "Work mode & stipend" },
  { id: 4, title: "Domains & skills", desc: "What you want to build" },
  { id: 5, title: "Availability", desc: "Start date & hours" },
  { id: 6, title: "Resume (optional)", desc: "Parse & match instantly" },
];

export default function OnboardingPage() {
  const router = useRouter();
  const { user, profile, loadingAuth, refreshAuth } = useApp();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);

  // Form state
  const [fullName, setFullName] = useState("");
  const [college, setCollege] = useState("");
  const [degree, setDegree] = useState("B.Tech");
  const [branch, setBranch] = useState("Computer Science");
  const [studyYear, setStudyYear] = useState("3rd Year");
  const [gradYear, setGradYear] = useState(2027);
  const [city, setCity] = useState("");
  const [regionState, setRegionState] = useState("");
  const [country, setCountry] = useState("India");
  const [workModePref, setWorkModePref] = useState<"any" | "remote" | "hybrid" | "onsite">("any");
  const [paidOnly, setPaidOnly] = useState(false);
  const [minStipend, setMinStipend] = useState<string>("");
  const [domains, setDomains] = useState<string[]>(["Software Engineering", "Full Stack"]);
  const [skills, setSkills] = useState<string[]>(["TypeScript", "React", "Python"]);
  const [skillQuery, setSkillQuery] = useState("");
  const [availabilityStart, setAvailabilityStart] = useState(
    new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)
  );
  const [durationMonths, setDurationMonths] = useState(3);
  const [hoursPerWeek, setHoursPerWeek] = useState(40);

  // Resume upload state
  const [uploading, setUploading] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const [parsedPreview, setParsedPreview] = useState<{
    fileName: string;
    atsScore: number;
    skills: string[];
    mode: string;
  } | null>(null);

  useEffect(() => {
    if (!loadingAuth && !user) router.replace("/login");
  }, [loadingAuth, user, router]);

  useEffect(() => {
    if (profile) {
      if (profile.full_name) setFullName(profile.full_name);
      if (profile.college) setCollege(profile.college);
      if (profile.degree) setDegree(profile.degree);
      if (profile.branch) setBranch(profile.branch);
      if (profile.study_year) setStudyYear(profile.study_year);
      if (profile.grad_year) setGradYear(profile.grad_year);
      if (profile.city) setCity(profile.city);
      if (profile.state) setRegionState(profile.state);
      if (profile.country) setCountry(profile.country);
      if (profile.work_mode_pref) setWorkModePref(profile.work_mode_pref);
      setPaidOnly(Boolean(profile.paid_only));
      if (profile.min_stipend) setMinStipend(String(profile.min_stipend));
      if (profile.domains?.length) setDomains(profile.domains);
      if (profile.skills?.length) setSkills(profile.skills);
      if (profile.availability_start) setAvailabilityStart(profile.availability_start);
      if (profile.duration_months) setDurationMonths(profile.duration_months);
      if (profile.hours_per_week) setHoursPerWeek(profile.hours_per_week);
    }
  }, [profile]);

  const toggleDomain = (d: string) =>
    setDomains((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));

  const addSkill = (s: string) => {
    const clean = s.trim();
    if (!clean) return;
    if (!skills.some((x) => x.toLowerCase() === clean.toLowerCase())) {
      setSkills((prev) => [...prev, clean]);
    }
    setSkillQuery("");
  };

  const removeSkill = (s: string) => setSkills((prev) => prev.filter((x) => x !== s));

  const saveProfile = async (complete = false) => {
    setSaving(true);
    try {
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
          city,
          state: regionState,
          country,
          work_mode_pref: workModePref,
          paid_only: paidOnly,
          min_stipend: minStipend ? Number(minStipend) : null,
          domains,
          skills,
          availability_start: availabilityStart || null,
          duration_months: Number(durationMonths),
          hours_per_week: Number(hoursPerWeek),
          onboarding_completed: complete ? true : undefined,
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        toast.error(d.error ?? "Failed to save profile");
        return false;
      }
      await refreshAuth();
      return true;
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async (file: File) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/resume/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Failed to parse resume");
        return;
      }
      const parsedSkills: string[] = data.resume.parsed_json.skills ?? [];
      setSkills((prev) => Array.from(new Set([...prev, ...parsedSkills])));
      setParsedPreview({
        fileName: data.resume.file_name,
        atsScore: data.resume.ats_score,
        skills: parsedSkills,
        mode: data.resume.parser_mode,
      });
      toast.success(`Parsed ${parsedSkills.length} skills! ${data.recommendedCount} internships matched.`);
    } finally {
      setUploading(false);
    }
  };

  const handlePasteParse = async () => {
    if (pasteText.trim().length < 25) {
      toast.error("Paste at least a short resume summary to parse.");
      return;
    }
    setUploading(true);
    try {
      const res = await fetch("/api/resume/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ raw_text: pasteText, file_name: "pasted_resume.txt" }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Failed to parse resume text");
        return;
      }
      const parsedSkills: string[] = data.resume.parsed_json.skills ?? [];
      setSkills((prev) => Array.from(new Set([...prev, ...parsedSkills])));
      setParsedPreview({
        fileName: data.resume.file_name,
        atsScore: data.resume.ats_score,
        skills: parsedSkills,
        mode: data.resume.parser_mode,
      });
      toast.success(`Analyzed! Matched ${data.recommendedCount} internships.`);
    } finally {
      setUploading(false);
    }
  };

  const finishOnboarding = async () => {
    const ok = await saveProfile(true);
    if (ok) {
      toast.success("Your personalized feed is ready!");
      router.push("/dashboard");
    }
  };

  const suggestions = SKILL_CATALOG.filter(
    (s) =>
      s.toLowerCase().includes(skillQuery.toLowerCase()) &&
      !skills.some((x) => x.toLowerCase() === s.toLowerCase())
  ).slice(0, 8);

  const progress = Math.round((step / STEPS.length) * 100);

  return (
    <AppShell>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Step {step} of {STEPS.length} — {STEPS[step - 1].title}</span>
            <span className="font-semibold text-rose-300 tabular-nums">{progress}%</span>
          </div>
          <div className="h-2 rounded-full bg-secondary overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-rose-500 to-rose-400"
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.35 }}
            />
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-border/70">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.22 }}
              className="space-y-5"
            >
              <div>
                <h1 className="font-display text-2xl font-bold">{STEPS[step - 1].title}</h1>
                <p className="text-sm text-muted-foreground">{STEPS[step - 1].desc}</p>
              </div>

              {step === 1 && (
                <div className="grid sm:grid-cols-2 gap-4">
                  <label className="sm:col-span-2 space-y-1.5">
                    <span className="text-xs font-medium text-muted-foreground">Full name</span>
                    <input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Aarav Mehta" className="w-full h-11 px-4 rounded-xl bg-secondary/60 border border-border text-sm outline-none focus:border-rose-500" />
                  </label>
                  <label className="sm:col-span-2 space-y-1.5">
                    <span className="text-xs font-medium text-muted-foreground">College / University</span>
                    <input value={college} onChange={(e) => setCollege(e.target.value)} placeholder="IIT Bombay / UC Berkeley / Waterloo" className="w-full h-11 px-4 rounded-xl bg-secondary/60 border border-border text-sm outline-none focus:border-rose-500" />
                  </label>
                  <label className="space-y-1.5">
                    <span className="text-xs font-medium text-muted-foreground">Degree</span>
                    <input value={degree} onChange={(e) => setDegree(e.target.value)} placeholder="B.Tech / B.S. / M.S." className="w-full h-11 px-4 rounded-xl bg-secondary/60 border border-border text-sm outline-none focus:border-rose-500" />
                  </label>
                  <label className="space-y-1.5">
                    <span className="text-xs font-medium text-muted-foreground">Branch / Major</span>
                    <input value={branch} onChange={(e) => setBranch(e.target.value)} placeholder="Computer Science" className="w-full h-11 px-4 rounded-xl bg-secondary/60 border border-border text-sm outline-none focus:border-rose-500" />
                  </label>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <div>
                    <span className="text-xs font-medium text-muted-foreground block mb-2">Current year of study</span>
                    <div className="flex flex-wrap gap-2">
                      {STUDY_YEARS.map((yr) => (
                        <button
                          key={yr}
                          type="button"
                          onClick={() => setStudyYear(yr)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition ${
                            studyYear === yr
                              ? "bg-rose-500/20 border-rose-500/50 text-rose-200"
                              : "border-border bg-secondary/40 text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {yr}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-3 gap-4">
                    <label className="space-y-1.5">
                      <span className="text-xs font-medium text-muted-foreground">Graduation year</span>
                      <input type="number" min={2020} max={2034} value={gradYear} onChange={(e) => setGradYear(Number(e.target.value))} className="w-full h-11 px-4 rounded-xl bg-secondary/60 border border-border text-sm outline-none focus:border-rose-500" />
                    </label>
                    <label className="space-y-1.5">
                      <span className="text-xs font-medium text-muted-foreground">Country</span>
                      <input value="India" disabled className="w-full h-11 px-4 rounded-xl bg-secondary/40 border border-border text-sm text-rose-300 font-medium cursor-not-allowed" />
                    </label>
                    <label className="space-y-1.5">
                      <span className="text-xs font-medium text-muted-foreground">State / UT (India)</span>
                      <select
                        value={regionState}
                        onChange={(e) => setRegionState(e.target.value)}
                        className="w-full h-11 px-3 rounded-xl bg-secondary border border-border text-sm outline-none focus:border-rose-500"
                      >
                        <option value="">All India (28 States + 8 UTs)</option>
                        {getStatesForCountry("India").map((st) => <option key={st} value={st}>{st}</option>)}
                      </select>
                    </label>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-5">
                  <div>
                    <span className="text-xs font-medium text-muted-foreground block mb-2">Preferred work mode</span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {WORK_MODES.map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setWorkModePref(m)}
                          className={`py-3 rounded-xl text-sm font-medium border capitalize transition ${
                            workModePref === m
                              ? "bg-rose-500/20 border-rose-500/50 text-rose-200"
                              : "border-border bg-secondary/40 text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>
                  <label className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-secondary/50 border border-border cursor-pointer">
                    <div>
                      <div className="text-sm font-semibold">Paid internships only</div>
                      <div className="text-xs text-muted-foreground">Off by default so unpaid academic-credit roles are also included.</div>
                    </div>
                    <input type="checkbox" checked={paidOnly} onChange={(e) => setPaidOnly(e.target.checked)} className="w-5 h-5 accent-rose-500" />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-muted-foreground">Minimum monthly stipend (optional)</span>
                    <input type="number" min={0} value={minStipend} onChange={(e) => setMinStipend(e.target.value)} placeholder="e.g. 1000" className="w-full h-11 px-4 rounded-xl bg-secondary/60 border border-border text-sm outline-none focus:border-rose-500" />
                  </label>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-5">
                  <div>
                    <span className="text-xs font-medium text-muted-foreground block mb-2">Target domains (multi-select)</span>
                    <div className="flex flex-wrap gap-2">
                      {DOMAINS.map((d) => {
                        const active = domains.includes(d);
                        return (
                          <button
                            key={d}
                            type="button"
                            onClick={() => toggleDomain(d)}
                            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                              active
                                ? "bg-rose-500/20 border-rose-500/50 text-rose-200"
                                : "border-border bg-secondary/40 text-muted-foreground hover:text-foreground"
                            }`}
                          >
                            {active ? "✓ " : ""}{d}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <span className="text-xs font-medium text-muted-foreground block">Your skills</span>
                    <div className="flex gap-2">
                      <input
                        value={skillQuery}
                        onChange={(e) => setSkillQuery(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addSkill(skillQuery);
                          }
                        }}
                        placeholder="Type a skill and press Enter (e.g. Docker, PyTorch)"
                        className="flex-1 h-10 px-4 rounded-xl bg-secondary/60 border border-border text-sm outline-none focus:border-rose-500"
                      />
                      <button type="button" onClick={() => addSkill(skillQuery)} className="px-4 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-200 text-xs font-semibold inline-flex items-center gap-1">
                        <Plus className="w-3.5 h-3.5" /> Add
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {suggestions.map((s) => (
                        <button key={s} type="button" onClick={() => addSkill(s)} className="text-[11px] px-2.5 py-1 rounded-full bg-secondary/70 border border-border hover:border-rose-400 text-muted-foreground hover:text-foreground transition">
                          + {s}
                        </button>
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {skills.map((s) => (
                        <span key={s} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-xs font-medium text-emerald-300">
                          {s}
                          <button type="button" onClick={() => removeSkill(s)} aria-label={`Remove ${s}`}>
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {step === 5 && (
                <div className="grid sm:grid-cols-3 gap-4">
                  <label className="space-y-1.5">
                    <span className="text-xs font-medium text-muted-foreground">Earliest start date</span>
                    <input type="date" value={availabilityStart} onChange={(e) => setAvailabilityStart(e.target.value)} className="w-full h-11 px-3 rounded-xl bg-secondary/60 border border-border text-sm outline-none focus:border-rose-500" />
                  </label>
                  <label className="space-y-1.5">
                    <span className="text-xs font-medium text-muted-foreground">Preferred duration (months)</span>
                    <input type="number" min={1} max={12} value={durationMonths} onChange={(e) => setDurationMonths(Number(e.target.value))} className="w-full h-11 px-4 rounded-xl bg-secondary/60 border border-border text-sm outline-none focus:border-rose-500" />
                  </label>
                  <label className="space-y-1.5">
                    <span className="text-xs font-medium text-muted-foreground">Hours / week</span>
                    <input type="number" min={10} max={50} value={hoursPerWeek} onChange={(e) => setHoursPerWeek(Number(e.target.value))} className="w-full h-11 px-4 rounded-xl bg-secondary/60 border border-border text-sm outline-none focus:border-rose-500" />
                  </label>
                </div>
              )}

              {step === 6 && (
                <div className="space-y-4">
                  <label
                    className="block rounded-2xl border-2 border-dashed border-rose-500/40 bg-rose-500/5 hover:bg-rose-500/10 p-8 text-center cursor-pointer transition"
                  >
                    <input
                      type="file"
                      accept=".pdf,.docx,.txt"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleFileUpload(f);
                      }}
                    />
                    <FileUp className="w-8 h-8 text-rose-400 mx-auto mb-2" />
                    <div className="font-display font-semibold text-sm">
                      {uploading ? "Analyzing your resume..." : "Drop PDF, DOCX, or TXT here (or click to browse)"}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Parsed with Gemini Flash when configured, or instant zero-key regex extractor.
                    </p>
                  </label>

                  <div className="space-y-2">
                    <span className="text-xs font-medium text-muted-foreground">Or paste resume text directly</span>
                    <textarea
                      rows={4}
                      value={pasteText}
                      onChange={(e) => setPasteText(e.target.value)}
                      placeholder="Paste your skills, projects, education, and experience..."
                      className="w-full p-3.5 rounded-xl bg-secondary/60 border border-border text-xs outline-none focus:border-rose-500"
                    />
                    <button type="button" onClick={handlePasteParse} disabled={uploading} className="px-4 py-2 rounded-xl bg-secondary border border-border hover:bg-secondary/80 text-xs font-semibold inline-flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-rose-400" />
                      Parse pasted resume
                    </button>
                  </div>

                  {parsedPreview && (
                    <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-4 space-y-2">
                      <div className="flex items-center justify-between text-xs font-semibold text-emerald-300">
                        <span className="inline-flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" />
                          Parsed {parsedPreview.fileName} ({parsedPreview.mode})
                        </span>
                        <span>ATS Score: {parsedPreview.atsScore}/100</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {parsedPreview.skills.map((s) => (
                          <span key={s} className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] text-emerald-200">{s}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="flex items-center justify-between pt-6 mt-6 border-t border-border/60">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={step === 1}
              className="px-4 py-2.5 rounded-xl border border-border text-sm font-medium inline-flex items-center gap-1.5 disabled:opacity-40"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>

            <div className="flex items-center gap-2">
              {step === STEPS.length ? (
                <>
                  <button
                    type="button"
                    onClick={finishOnboarding}
                    disabled={saving}
                    className="px-4 py-2.5 rounded-xl border border-border text-sm font-medium"
                  >
                    Skip / Finish
                  </button>
                  <button
                    type="button"
                    onClick={finishOnboarding}
                    disabled={saving}
                    className="gradient-btn px-6 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5"
                  >
                    {saving ? "Saving..." : "See my Top Picks"}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={async () => {
                    await saveProfile(false);
                    setStep((s) => Math.min(STEPS.length, s + 1));
                  }}
                  disabled={saving}
                  className="gradient-btn px-6 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5"
                >
                  Continue <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
