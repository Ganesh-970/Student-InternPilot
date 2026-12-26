"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import {
  Bookmark,
  Briefcase,
  Building2,
  Compass,
  Kanban,
  LayoutDashboard,
  Search,
  Settings,
  ShieldCheck,
} from "lucide-react";
import { useApp } from "./providers";

interface SearchHit {
  id: string;
  title: string;
  company: { name: string; slug: string };
}

interface CompanyHit {
  slug: string;
  name: string;
  ats_type: string;
}

export function CommandPalette() {
  const { commandOpen, setCommandOpen, user } = useApp();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [internships, setInternships] = useState<SearchHit[]>([]);
  const [companies, setCompanies] = useState<CompanyHit[]>([]);

  useEffect(() => {
    if (!commandOpen) return;
    fetch("/api/internships?limit=15")
      .then((r) => r.json())
      .then((d) => setInternships(d.items ?? []))
      .catch(() => {});
    fetch("/api/companies")
      .then((r) => r.json())
      .then((d) => setCompanies(d.companies ?? []))
      .catch(() => {});
  }, [commandOpen]);

  const go = (href: string) => {
    setCommandOpen(false);
    setQuery("");
    router.push(href);
  };

  if (!commandOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-[14vh] px-4"
      onClick={() => setCommandOpen(false)}
    >
      <div
        className="w-full max-w-xl glass-panel rounded-2xl border border-border shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <Command label="Command Palette" className="bg-transparent">
          <div className="flex items-center gap-3 px-4 border-b border-border">
            <Search className="w-4 h-4 text-muted-foreground" />
            <Command.Input
              value={query}
              onValueChange={setQuery}
              placeholder="Search internships, companies, or jump to a page..."
              className="w-full h-12 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              autoFocus
            />
            <button
              onClick={() => setCommandOpen(false)}
              className="text-[11px] rounded-md border border-border px-1.5 py-0.5 text-muted-foreground"
            >
              ESC
            </button>
          </div>

          <Command.List className="max-h-80 overflow-y-auto p-2 space-y-2">
            <Command.Empty className="py-6 text-center text-sm text-muted-foreground">
              No matching results found.
            </Command.Empty>

            <Command.Group heading="Pages" className="text-[11px] text-muted-foreground px-2 py-1">
              {[
                { label: "Dashboard & Top Picks", href: "/dashboard", icon: LayoutDashboard },
                { label: "Explore All Internships", href: "/explore", icon: Compass },
                { label: "Application Tracker (Kanban)", href: "/tracker", icon: Kanban },
                { label: "Saved, Alerts & Calendar", href: "/saved", icon: Bookmark },
                { label: "Companies Directory", href: "/companies", icon: Building2 },
                { label: "Profile & Resume Settings", href: "/settings", icon: Settings },
                ...(user?.role === "admin"
                  ? [{ label: "Admin Console", href: "/admin", icon: ShieldCheck }]
                  : []),
              ].map((p) => (
                <Command.Item
                  key={p.href}
                  onSelect={() => go(p.href)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-foreground aria-selected:bg-rose-500/20 cursor-pointer"
                >
                  <p.icon className="w-4 h-4 text-rose-400" />
                  {p.label}
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group heading="Live Internships" className="text-[11px] text-muted-foreground px-2 py-1">
              {internships.slice(0, 8).map((item) => (
                <Command.Item
                  key={item.id}
                  value={`${item.title} ${item.company.name}`}
                  onSelect={() => go(`/internships/${item.id}`)}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-sm text-foreground aria-selected:bg-rose-500/20 cursor-pointer"
                >
                  <span className="flex items-center gap-2 truncate">
                    <Briefcase className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                    <span className="truncate">{item.title}</span>
                  </span>
                  <span className="text-xs text-muted-foreground shrink-0">{item.company.name}</span>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group heading="Official Companies" className="text-[11px] text-muted-foreground px-2 py-1">
              {companies.slice(0, 8).map((c) => (
                <Command.Item
                  key={c.slug}
                  value={`${c.name} ${c.ats_type}`}
                  onSelect={() => go(`/companies/${c.slug}`)}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-sm text-foreground aria-selected:bg-rose-500/20 cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Building2 className="w-3.5 h-3.5 text-red-400" />
                    {c.name}
                  </span>
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    {c.ats_type}
                  </span>
                </Command.Item>
              ))}
            </Command.Group>
          </Command.List>
        </Command>
      </div>
    </div>
  );
}
