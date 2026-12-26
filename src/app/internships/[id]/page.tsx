"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import confetti from "canvas-confetti";
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  Clock,
  Copy,
  ExternalLink,
  FileText,
  MapPin,
  Sparkles,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";
import type { Company, EnrichedInternship } from "@/lib/types";
import { AppShell } from "@/components/app-shell";
import { useApp } from "@/components/providers";
import {
  CompanyAvatar,
  formatShortDate,
  InternshipCard,
  VerifiedOfficialBadge,
} from "@/components/ui-kit";
import { getLearningResource } from "@/lib/config";
import { daysUntil, formatRelativeDate, formatStipend, sanitizeHtml } from "@/lib/utils";

export default function InternshipDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, hasResume } = useApp();
  const [item, setItem] = useState<EnrichedInternship | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [similar, setSimilar] = useState<EnrichedInternship[]>([]);
  const [loading, setLoading] = useState(true);

  const [aiLoading, setAiLoading] = useState<string | null>(null);
  const [coverLetter, setCoverLetter] = useState<{ content: string; mode: string } | null>(null);
  const [resumeTips, setResumeTips] = useState<{
    tips: string[];
    courses: Array<{ skill: string; label: string; url: string; provider: string }>;
    mode: string;
  } | null>(null);

  const loadDetail = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/internships/${encodeURIComponent(id)}`);
      if (!res.ok) return;
      const d = await res.json();
      setItem(d.internship);
      setCompany(d.company);
      setSimilar(d.similar ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleSave = async () => {
    if (!user) {
      router.push("/login");
      return;
    }
    const res = await fetch("/api/saved", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ internship_id: id }),
    });
    if (!res.ok) return;
    const d = await res.json();
    setItem((prev) => (prev ? { ...prev, saved: d.saved } : prev));
    toast.success(d.saved ? "Saved!" : "Removed from saved");
  };

  const handleApply = async () => {
    if (!item) return;
    window.open(item.apply_url, "_blank", "noopener,noreferrer");
    if (!user) {
      toast.info("Opened official site — sign in to save this application in your tracker.");
      return;
    }
    const res = await fetch("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ internship_id: item.id, stage: "applied" }),
    });
    if (!res.ok) return;
    const d = await res.json();
    if (d.celebrateFirst) {
      confetti({ particleCount: 110, spread: 75, origin: { y: 0.6 } });
    }
    setItem((prev) => (prev ? { ...prev, application: d.application } : prev));
    toast.success("Opened official application page & added to Tracker", {
      description: "We never submit on your behalf — finish applying on the company's tab.",
      action: {
        label: "Undo",
        onClick: async () => {
          await fetch(`/api/applications?id=${encodeURIComponent(d.application.id)}`, { method: "DELETE" });
          loadDetail();
        },
      },
    });
  };

  const runAi = async (action: "cover_letter" | "resume_tips") => {
    if (!user) {
      toast.info("Sign in to generate tailored AI prep materials");
      router.push("/login");
      return;
    }
    setAiLoading(action);
    try {
      const res = await fetch(`/api/internships/${encodeURIComponent(id)}/ai`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const d = await res.json();
      if (!res.ok) {
        toast.error(d.error ?? "AI assistant unavailable");
        return;
      }
      if (action === "cover_letter") setCoverLetter({ content: d.content, mode: d.mode });
      else setResumeTips({ tips: d.tips, courses: d.courses, mode: d.mode });
    } finally {
      setAiLoading(null);
    }
  };

  if (loading) {
    return (
      <AppShell>
        <div className="space-y-4">
          <div className="h-8 w-36 rounded-xl skeleton-shimmer" />
          <div className="h-64 w-full rounded-3xl skeleton-shimmer" />
        </div>
      </AppShell>
    );
  }

  if (!item) {
    return (
      <AppShell>
        <div className="glass-panel rounded-3xl p-12 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold">Internship not found</h1>
          <Link href="/explore" className="gradient-btn px-5 py-2.5 rounded-xl text-sm font-semibold inline-block">
            Back to Explore
          </Link>
        </div>
      </AppShell>
    );
  }

  const stipendText = formatStipend(
    item.paid,
    item.stipend_min,
    item.stipend_max,
    item.stipend_currency,
    item.stipend_period
  );

  return (
    <AppShell>
      <div className="space-y-8">
        <button onClick={() => router.back()} className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition">
          <ArrowLeft className="w-3.5 h-3.5" /> Back
        </button>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Left Main Column */}
          <div className="lg:col-span-8 space-y-6">
            <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-border/70 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <CompanyAvatar name={item.company.name} slug={item.company.slug} size="lg" />
                  <div className="space-y-1">
                    <Link href={`/companies/${item.company.slug}`} className="text-sm font-medium text-rose-400 hover:underline">
                      {item.company.name}
                    </Link>
                    <h1 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
                      {item.title}
                    </h1>
                    <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {item.location}</span>
                      <span className="capitalize">• {item.work_mode}</span>
                      {item.duration && <span className="inline-flex items-center gap-1">• <Clock className="w-3.5 h-3.5" /> {item.duration}</span>}
                      {item.deadline && <span className="inline-flex items-center gap-1 text-amber-300">• <Calendar className="w-3.5 h-3.5" /> Deadline: {item.deadline}</span>}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <VerifiedOfficialBadge url={item.source_url} source={item.source} isDemoSeed={item.is_demo_seed} />
                <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium">{item.domain}</span>
                <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-xs font-semibold text-emerald-300">
                  {stipendText}
                </span>
                <span className="rounded-full bg-secondary px-3 py-1 text-xs">
                  Eligible: {item.eligibility_years.join(", ")}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button onClick={handleApply} className="gradient-btn px-6 py-3 rounded-2xl text-sm font-semibold inline-flex items-center gap-2">
                  Apply on official site <ExternalLink className="w-4 h-4" />
                </button>
                <button onClick={handleSave} className={`px-5 py-3 rounded-2xl text-sm font-medium border inline-flex items-center gap-2 transition ${item.saved ? "bg-rose-500/15 border-rose-500/40 text-rose-300" : "border-border hover:bg-secondary"}`}>
                  <Bookmark className="w-4 h-4" /> {item.saved ? "Saved" : "Save"}
                </button>
                <a href={item.source_url} target="_blank" rel="noopener noreferrer" className="px-4 py-3 rounded-2xl text-xs font-medium border border-border hover:bg-secondary inline-flex items-center gap-1.5">
                  View original posting <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Note: We never submit applications on your behalf. Clicking Apply opens the employer&apos;s official career page in a new tab and logs it in your Application Tracker.
              </p>
            </div>

            {/* Sanitized Description */}
            <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-4">
              <h2 className="font-display text-xl font-bold">About this role</h2>
              <div
                className="prose prose-invert prose-sm max-w-none text-foreground/90 leading-relaxed space-y-3"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(item.description_html || `<p>${item.description_text}</p>`) }}
              />
            </div>

            {/* AI Extras */}
            <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-5 border border-rose-500/25">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 border border-rose-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-rose-300 mb-2">
                    <Sparkles className="w-3 h-3" /> AI-generated prep assistant
                  </span>
                  <h2 className="font-display text-xl font-bold">Tailor your application</h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => runAi("cover_letter")} disabled={aiLoading !== null} className="px-4 py-2 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-200 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-rose-500/30 transition disabled:opacity-50">
                    <FileText className="w-3.5 h-3.5" />
                    {aiLoading === "cover_letter" ? "Drafting..." : "Tailored cover letter"}
                  </button>
                  <button onClick={() => runAi("resume_tips")} disabled={aiLoading !== null} className="px-4 py-2 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-200 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-rose-500/30 transition disabled:opacity-50">
                    <Wand2 className="w-3.5 h-3.5" />
                    {aiLoading === "resume_tips" ? "Analyzing..." : "Improve resume for role"}
                  </button>
                </div>
              </div>

              {coverLetter && (
                <div className="rounded-2xl bg-secondary/60 border border-border p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-rose-300">
                      AI-generated Cover Letter ({coverLetter.mode === "gemini" ? "Gemini Flash" : "Smart Template Fallback"})
                    </span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(coverLetter.content);
                        toast.success("Copied cover letter!");
                      }}
                      className="text-xs inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
                    >
                      <Copy className="w-3.5 h-3.5" /> Copy
                    </button>
                  </div>
                  <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-foreground/90">
                    {coverLetter.content}
                  </pre>
                </div>
              )}

              {resumeTips && (
                <div className="rounded-2xl bg-secondary/60 border border-border p-5 space-y-4">
                  <span className="text-xs font-semibold text-rose-300 block">
                    AI-generated Resume Tips ({resumeTips.mode === "gemini" ? "Gemini Flash" : "Smart Heuristic Fallback"})
                  </span>
                  <ul className="space-y-2 text-sm">
                    {resumeTips.tips.map((t, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-rose-400 font-bold">•</span>
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                  {resumeTips.courses.length > 0 && (
                    <div className="pt-2 border-t border-border/60 space-y-2">
                      <div className="text-xs font-semibold text-muted-foreground">Free resources for missing skills:</div>
                      <div className="flex flex-wrap gap-2">
                        {resumeTips.courses.map((c) => (
                          <a key={c.skill} href={c.url} target="_blank" rel="noopener noreferrer" className="rounded-xl border border-border bg-card px-3 py-1.5 text-xs hover:border-rose-400 inline-flex items-center gap-1.5">
                            <strong>{c.skill}:</strong> {c.label} <ExternalLink className="w-3 h-3" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Sidebar: Key Dates, Eligibility & Skills (no star rating) */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
            <div className="glass-panel rounded-3xl p-6 border border-rose-500/30 space-y-5">
              <h2 className="font-display font-bold text-lg">Key dates & details</h2>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-secondary/60 p-3.5">
                  <div className="text-[11px] text-muted-foreground">Released on</div>
                  <div className="font-display font-semibold text-sm mt-0.5">
                    {formatShortDate(item.posted_at)}
                  </div>
                  <div className="text-[10px] text-rose-300">{formatRelativeDate(item.posted_at)}</div>
                </div>
                <div className="rounded-2xl bg-secondary/60 p-3.5">
                  <div className="text-[11px] text-muted-foreground">Last date to apply</div>
                  <div className="font-display font-semibold text-sm mt-0.5">
                    {item.deadline ? formatShortDate(item.deadline) : "Rolling"}
                  </div>
                  <div className="text-[10px] text-amber-300">
                    {item.deadline
                      ? (() => {
                          const d = daysUntil(item.deadline);
                          return d !== null && d >= 0 ? `${d} day${d === 1 ? "" : "s"} left` : "Closed";
                        })()
                      : "Check official site"}
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between py-2 border-b border-border/50">
                  <span className="text-muted-foreground">Stipend</span>
                  <span className="font-semibold text-emerald-300">{stipendText}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border/50">
                  <span className="text-muted-foreground">Duration</span>
                  <span className="font-medium">{item.duration || "Check official site"}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border/50">
                  <span className="text-muted-foreground">Mode</span>
                  <span className="font-medium capitalize">{item.work_mode}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-muted-foreground">Eligibility</span>
                  <span className="font-medium text-right">{item.eligibility_years.join(", ")}</span>
                </div>
              </div>

              {item.skills_required.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Key skills & free learning
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {Array.from(new Set(item.skills_extracted)).slice(0, 10).map((s) => {
                      const res = getLearningResource(s);
                      return (
                        <a
                          key={s}
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bounce-chip inline-flex items-center gap-1 rounded-full bg-secondary border border-border hover:border-rose-500/45 px-2.5 py-1 text-[11px]"
                          title={`${res.label} (${res.provider})`}
                        >
                          {s}
                          <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {company && (
              <Link href={`/companies/${company.slug}`} className="glass-panel rounded-3xl p-5 block hover:border-rose-500/40 transition space-y-2">
                <div className="flex items-center gap-3">
                  <CompanyAvatar name={company.name} slug={company.slug} />
                  <div>
                    <div className="font-display font-bold">{company.name}</div>
                    <div className="text-xs text-muted-foreground uppercase tracking-wider">
                      {company.ats_type} · {company.official_domain}
                    </div>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">{company.description}</p>
              </Link>
            )}
          </aside>
        </div>

        {/* Similar Internships */}
        {similar.length > 0 && (
          <section className="space-y-4 pt-4">
            <h2 className="font-display text-2xl font-bold">Similar internships</h2>
            <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
              {similar.map((s) => (
                <InternshipCard key={s.id} item={s} compact />
              ))}
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}
