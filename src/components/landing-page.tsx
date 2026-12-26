"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import * as Accordion from "@radix-ui/react-accordion";
import {
  ArrowRight,
  BadgeCheck,
  CalendarClock,
  ChevronDown,
  ExternalLink,
  Moon,
  Radio,
  ShieldCheck,
  Sun,
} from "lucide-react";
import { APP_CONFIG } from "@/lib/config";
import { BrandLogo } from "./app-shell";
import { useApp } from "./providers";

interface LandingStats {
  liveInternships: number;
  companiesCount: number;
}

const MARQUEE_BRANDS = [
  "Paytm", "Zeta", "Rubrik", "Stripe", "Palantir", "Pinterest", "Robinhood",
  "Lyft", "Airbnb", "Databricks", "Coinbase", "Cloudflare", "MongoDB", "Figma",
  "Duolingo", "Ramp", "Roblox", "Datadog", "Notion", "Sierra", "Asana",
  "Instacart", "Perplexity AI", "Scale AI", "Dropbox", "Replit", "Modal",
];

const QUICK_PICKS = [
  { label: "All Verified Live", href: "/explore" },
  { label: "India Only", href: "/explore?region=india" },
  { label: "Remote Only", href: "/explore?region=remote" },
  { label: "Paytm (Live)", href: "/explore?q=Paytm" },
  { label: "Rubrik (Live)", href: "/explore?q=Rubrik" },
  { label: "Stripe (Live)", href: "/explore?q=Stripe" },
  { label: "Official India Portals →", href: "/companies" },
];

const FAQS = [
  {
    q: "Do all Apply buttons go directly to the application page?",
    a: "Yes. Every single internship in our Live feed comes directly from Greenhouse (#app), Lever (/apply), or Ashby (/application) official public APIs. Clicking 'Apply directly' opens that exact job's real application form — never a generic homepage.",
  },
  {
    q: "What happens when a company closes an internship?",
    a: "Our 30-minute auto-sync worker re-fetches every board's live HTTP 200 job list. The moment a role disappears from the company's official ATS feed, it is immediately marked 'closed' and removed from Explore and Dashboard.",
  },
  {
    q: "Where are Tata, Infosys, IITs, NITs, ISRO & DRDO?",
    a: "Because those organizations don't expose public ATS JSON APIs, we never fake individual job postings for them. Instead, they live cleanly inside the 'India Portals' tab on /companies linking straight to their official career/fellowship portals.",
  },
];

export function LandingPage() {
  const { user, theme, toggleTheme } = useApp();
  const [stats, setStats] = useState<LandingStats>({ liveInternships: 240, companiesCount: 36 });

  useEffect(() => {
    fetch("/api/stats")
      .then((r) => r.json())
      .then((d) => {
        if (d.liveInternships) setStats(d);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground relative overflow-x-clip">
      <div className="pointer-events-none fixed inset-0 bg-grid-pattern opacity-70 -z-10" />

      <header className="sticky top-0 z-40 glass-nav">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <BrandLogo />
          <nav className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <Link href="/explore" className="hover:text-foreground">Live Roles ({stats.liveInternships})</Link>
            <Link href="/institutes" className="hover:text-foreground">IITs, NITs & Workshops</Link>
            <Link href="/sources" className="hover:text-foreground">Sources (74)</Link>
            <Link href="/companies" className="hover:text-foreground">Companies</Link>
          </nav>
          <div className="flex items-center gap-2">
            <button onClick={toggleTheme} className="p-2 rounded-xl border border-border hover:bg-secondary" aria-label="Toggle color theme">
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            {user ? (
              <Link href="/dashboard" className="bounce-chip gradient-btn px-4 py-2 rounded-xl text-sm font-semibold">Dashboard</Link>
            ) : (
              <>
                <Link href="/login" className="bounce-chip hidden sm:inline-flex px-3.5 py-2 rounded-xl text-sm font-medium hover:bg-secondary">Sign in</Link>
                <Link href="/signup" className="bounce-chip gradient-btn px-4 py-2 rounded-xl text-sm font-semibold">Get started</Link>
              </>
            )}
          </div>
        </div>
      </header>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 pt-16 pb-14 sm:pt-24 sm:pb-20 text-center space-y-7">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-950/40 px-4 py-1.5 text-xs font-medium text-rose-300"
        >
          <Radio className="w-3.5 h-3.5 animate-pulse" />
          100% Real Live ATS Jobs · Auto-closed the moment employers remove them
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="font-display text-4xl sm:text-6xl font-bold tracking-tight leading-[1.06]"
        >
          {stats.liveInternships} verified live internships,{" "}
          <span className="gradient-text">direct apply only.</span>
        </motion.h1>

        <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Zero fake listings. Zero dead links. Zero middlemen. Every card jumps straight to the
          employer&apos;s exact application form and checks for closures every 30 minutes.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link href="/explore" className="bounce-chip gradient-btn px-7 h-12 rounded-2xl text-sm font-semibold inline-flex items-center gap-2">
            Browse {stats.liveInternships} Live Roles
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link href="/institutes" className="bounce-chip px-6 h-12 rounded-2xl border border-border bg-secondary/40 hover:bg-secondary text-sm font-semibold inline-flex items-center gap-2">
            IITs, NITs, Summer/Winter & Workshops
            <ExternalLink className="w-4 h-4 text-rose-400" />
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          {QUICK_PICKS.map((qp) => (
            <Link
              key={qp.label}
              href={qp.href}
              className="bounce-chip px-3.5 py-1.5 rounded-full border border-border bg-secondary/50 hover:border-rose-500/45 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              {qp.label}
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-4 max-w-md mx-auto pt-6 border-t border-border/60">
          <div>
            <div className="font-display text-2xl sm:text-3xl font-bold tabular-nums">{stats.liveInternships}</div>
            <div className="text-[11px] text-muted-foreground mt-0.5">Verified live roles</div>
          </div>
          <div>
            <div className="font-display text-2xl sm:text-3xl font-bold tabular-nums">{stats.companiesCount}</div>
            <div className="text-[11px] text-muted-foreground mt-0.5">Live ATS boards</div>
          </div>
          <div>
            <div className="font-display text-2xl sm:text-3xl font-bold tabular-nums text-rose-400">30m</div>
            <div className="text-[11px] text-muted-foreground mt-0.5">Closure check</div>
          </div>
        </div>
      </section>

      <section className="border-y border-border/60 bg-card/30 py-4 overflow-hidden">
        <div className="flex animate-marquee gap-10 whitespace-nowrap items-center pr-10">
          {[...MARQUEE_BRANDS, ...MARQUEE_BRANDS].map((b, i) => (
            <span key={`${b}-${i}`} className="font-display font-medium text-sm text-muted-foreground/75">
              {b}
            </span>
          ))}
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16 grid md:grid-cols-3 gap-4">
        {[
          { icon: ShieldCheck, title: "Direct Job Form Links", desc: "Greenhouse (#app), Lever (/apply), and Ashby (/application) take you straight to the real apply form." },
          { icon: Radio, title: "Instant Auto-Close", desc: "Every 30 minutes we re-check each live board. If a company removes an internship, it disappears here immediately." },
          { icon: CalendarClock, title: "Honest Dates & Portals", desc: "Shows exact posted date and deadline when published — never invents fake roles for non-API portals." },
        ].map((card) => (
          <motion.div
            key={card.title}
            whileHover={{ y: -3 }}
            transition={{ type: "spring", stiffness: 380, damping: 22 }}
            className="glass-panel rounded-3xl p-6 space-y-2.5 border border-border/80"
          >
            <div className="w-9 h-9 rounded-xl bg-rose-500/12 border border-rose-500/25 flex items-center justify-center">
              <card.icon className="w-4 h-4 text-rose-400" />
            </div>
            <h2 className="font-display font-bold text-base">{card.title}</h2>
            <p className="text-xs text-muted-foreground leading-relaxed">{card.desc}</p>
          </motion.div>
        ))}
      </section>

      <section className="max-w-2xl mx-auto px-4 sm:px-6 pb-16 space-y-4">
        <Accordion.Root type="single" collapsible className="space-y-2">
          {FAQS.map((item, idx) => (
            <Accordion.Item key={idx} value={`faq-${idx}`} className="glass-panel rounded-2xl px-5 border border-border/75">
              <Accordion.Header>
                <Accordion.Trigger className="w-full py-3.5 flex items-center justify-between text-left text-sm font-medium group">
                  <span>{item.q}</span>
                  <ChevronDown className="w-4 h-4 text-muted-foreground transition-transform group-data-[state=open]:rotate-180 shrink-0 ml-3" />
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="pb-3.5 text-xs text-muted-foreground leading-relaxed">
                {item.a}
              </Accordion.Content>
            </Accordion.Item>
          ))}
        </Accordion.Root>
      </section>

      <footer className="border-t border-border/60 py-7">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-3">
            <BrandLogo />
            <span>© {new Date().getFullYear()} {APP_CONFIG.APP_NAME}</span>
          </div>
          <div className="flex items-center gap-5">
            <BadgeCheck className="w-3.5 h-3.5 text-rose-400" />
            <Link href="/explore" className="hover:text-foreground">Live Roles</Link>
            <Link href="/companies" className="hover:text-foreground">Companies</Link>
            <Link href="/tracker" className="hover:text-foreground">Tracker</Link>
            <Link href="/admin" className="hover:text-foreground">Admin</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
