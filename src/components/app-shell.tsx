"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Bookmark,
  Building2,
  Compass,
  Database,
  Flame,
  GraduationCap,
  Kanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  X,
} from "lucide-react";
import { APP_CONFIG } from "@/lib/config";
import { cn } from "@/lib/utils";
import { useApp } from "./providers";
import { toast } from "sonner";

export function BrandLogo() {
  return (
    <Link href="/" className="bounce-chip inline-flex items-center gap-2.5 group shrink-0">
      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-600 to-red-900 p-[1.5px] shadow-[0_0_20px_-6px_rgba(225,29,72,0.65)]">
        <div className="w-full h-full rounded-[10px] bg-obsidian flex items-center justify-center">
          <Compass className="w-4 h-4 text-rose-400 group-hover:rotate-45 transition-transform duration-300" />
        </div>
      </div>
      <span className="font-display font-bold text-lg tracking-tight">
        {APP_CONFIG.SHORT_NAME}
        <span className="text-rose-500">.</span>
      </span>
    </Link>
  );
}

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/institutes", label: "IITs & NITs", icon: GraduationCap },
  { href: "/tracker", label: "Tracker", icon: Kanban },
  { href: "/saved", label: "Saved", icon: Bookmark },
  { href: "/companies", label: "Companies", icon: Building2 },
  { href: "/sources", label: "Sources (74)", icon: Database },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    user,
    profile,
    demoMode,
    unreadNotifications,
    theme,
    toggleTheme,
    setCommandOpen,
    refreshAuth,
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    await refreshAuth();
    toast.success("Signed out safely");
    router.push("/");
  };

  return (
    <div className="min-h-screen flex flex-col bg-background relative">
      <div className="pointer-events-none fixed inset-0 bg-grid-pattern opacity-70 -z-10" />

      <header className="sticky top-0 z-40 glass-nav">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <BrandLogo />
            <nav className="hidden lg:flex items-center gap-1" aria-label="Primary navigation">
              {NAV_ITEMS.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "bounce-chip px-3 py-2 rounded-xl text-sm font-medium inline-flex items-center gap-1.5",
                      active
                        ? "bg-rose-500/15 text-rose-300 border border-rose-500/35"
                        : "text-muted-foreground hover:text-foreground hover:bg-secondary/70"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                );
              })}
              {user?.role === "admin" && (
                <Link
                  href="/admin"
                  className={cn(
                    "bounce-chip px-3 py-2 rounded-xl text-sm font-medium inline-flex items-center gap-1.5",
                    pathname.startsWith("/admin")
                      ? "bg-rose-500/15 text-rose-300 border border-rose-500/35"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary/70"
                  )}
                >
                  <ShieldCheck className="w-4 h-4" />
                  Admin
                </Link>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            {demoMode && (
              <span
                className="hidden sm:inline-flex items-center rounded-full bg-rose-950/60 border border-rose-500/25 px-2.5 py-1 text-[11px] font-medium text-rose-300"
                title="Zero-key local persistent DB mode active"
              >
                Local DB
              </span>
            )}

            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-secondary/80 border border-border text-xs text-muted-foreground hover:text-foreground"
              aria-label="Open command palette"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search</span>
              <kbd className="rounded bg-background/80 px-1.5 py-0.5 text-[10px] border border-border">
                ⌘K
              </kbd>
            </button>

            {user && profile && (
              <span
                className="hidden sm:inline-flex items-center gap-1 rounded-full bg-rose-500/12 border border-rose-500/25 px-2.5 py-1 text-xs font-semibold text-rose-300"
                title={`${profile.streak_days}-day active streak`}
              >
                <Flame className="w-3.5 h-3.5" />
                {profile.streak_days}d
              </span>
            )}

            {user && (
              <Link
                href="/saved#notifications"
                className="bounce-chip relative p-2 rounded-xl border border-border hover:bg-secondary"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifications > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-[10px] font-bold text-white flex items-center justify-center">
                    {unreadNotifications > 9 ? "9+" : unreadNotifications}
                  </span>
                )}
              </Link>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-border hover:bg-secondary"
              aria-label="Toggle color theme"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {user ? (
              <div className="hidden sm:flex items-center gap-1.5">
                <Link
                  href="/settings"
                  className="bounce-chip p-2 rounded-xl border border-border hover:bg-secondary"
                  aria-label="Profile and settings"
                >
                  <Settings className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="p-2 rounded-xl border border-border hover:bg-rose-500/15 hover:text-rose-300"
                  aria-label="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  href="/login"
                  className="bounce-chip px-3.5 py-2 rounded-xl text-sm font-medium hover:bg-secondary"
                >
                  Sign in
                </Link>
                <Link href="/signup" className="bounce-chip gradient-btn px-4 py-2 rounded-xl text-sm font-semibold">
                  Get started
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              className="lg:hidden p-2 rounded-xl border border-border hover:bg-secondary"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-border bg-background/95 backdrop-blur-xl px-4 py-4 space-y-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="bounce-chip flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium hover:bg-secondary"
                >
                  <Icon className="w-4 h-4 text-rose-400" />
                  {item.label}
                </Link>
              );
            })}
            {user?.role === "admin" && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="bounce-chip flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium hover:bg-secondary"
              >
                <ShieldCheck className="w-4 h-4 text-rose-400" />
                Admin Console
              </Link>
            )}
            <div className="pt-2 border-t border-border flex items-center gap-2">
              {user ? (
                <>
                  <Link
                    href="/settings"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center py-2 rounded-xl border border-border text-sm font-medium"
                  >
                    Settings
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex-1 py-2 rounded-xl bg-rose-500/15 text-rose-300 text-sm font-medium"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center py-2 rounded-xl border border-border text-sm font-medium"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center py-2 rounded-xl gradient-btn text-sm font-semibold"
                  >
                    Get started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}
