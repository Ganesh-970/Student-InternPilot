"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, ExternalLink } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { CompanyAvatar, InternshipCard, SkeletonCard } from "@/components/ui-kit";
import type { Company, EnrichedInternship } from "@/lib/types";

export default function CompanyDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [company, setCompany] = useState<Company | null>(null);
  const [items, setItems] = useState<EnrichedInternship[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/companies").then((r) => r.json()),
      fetch(`/api/internships?company=${encodeURIComponent(slug)}&limit=40`).then((r) => r.json()),
    ])
      .then(([cData, iData]) => {
        setCompany((cData.companies ?? []).find((c: Company) => c.slug === slug) ?? null);
        setItems(iData.items ?? []);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  return (
    <AppShell>
      <div className="space-y-6">
        <Link href="/companies" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-3.5 h-3.5" /> All companies
        </Link>

        {company && (
          <div className="glass-panel rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <CompanyAvatar name={company.name} slug={company.slug} size="lg" />
              <div className="space-y-1">
                <h1 className="font-display text-3xl font-bold">{company.name}</h1>
                <p className="text-sm text-muted-foreground">{company.description}</p>
                <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                  <span className="rounded-full bg-rose-500/15 border border-rose-500/30 px-2.5 py-0.5 text-rose-300 uppercase tracking-wider font-medium">
                    {company.ats_type} ATS
                  </span>
                  <span className="inline-flex items-center gap-1 text-emerald-300">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Health: {company.health}
                  </span>
                </div>
              </div>
            </div>
            <a
              href={`https://${company.official_domain}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-xl border border-border hover:bg-secondary text-xs font-semibold inline-flex items-center gap-1.5 self-start"
            >
              Official site <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}

        <div className="space-y-3">
          <h2 className="font-display text-xl font-bold">Open internships ({items.length})</h2>
          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3].map((i) => <SkeletonCard key={i} />)}
            </div>
          ) : items.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {items.map((item) => <InternshipCard key={item.id} item={item} />)}
            </div>
          ) : (
            <div className="glass-panel rounded-3xl p-8 text-center text-sm text-muted-foreground">
              No active internships currently listed for this board.
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
