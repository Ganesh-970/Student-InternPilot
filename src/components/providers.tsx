"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Toaster } from "sonner";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import type { Profile, ResumeRecord } from "@/lib/types";
import { CommandPalette } from "./command-palette";

interface AuthUser {
  id: string;
  email: string;
  role: "user" | "admin";
}

interface AppContextValue {
  user: AuthUser | null;
  profile: Profile | null;
  hasResume: boolean;
  activeResume: Omit<ResumeRecord, "embedding" | "raw_text"> | null;
  unreadNotifications: number;
  demoMode: boolean;
  loadingAuth: boolean;
  refreshAuth: () => Promise<void>;
  theme: "dark" | "light";
  toggleTheme: () => void;
  commandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProviders");
  return ctx;
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [hasResume, setHasResume] = useState(false);
  const [activeResume, setActiveResume] = useState<Omit<ResumeRecord, "embedding" | "raw_text"> | null>(null);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [demoMode, setDemoMode] = useState(true);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [commandOpen, setCommandOpen] = useState(false);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setUser(data.user ?? null);
      setProfile(data.profile ?? null);
      setHasResume(Boolean(data.hasResume ?? data.activeResume));
      setActiveResume(data.activeResume ?? null);
      setUnreadNotifications(data.unreadNotifications ?? 0);
      setDemoMode(Boolean(data.demoMode));
    } catch {
      // Keep current state
    } finally {
      setLoadingAuth(false);
    }
  }, []);

  useEffect(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem("internpilot_theme") : null;
    if (saved === "light" || saved === "dark") {
      setTheme(saved);
      document.documentElement.classList.toggle("dark", saved === "dark");
    } else {
      document.documentElement.classList.add("dark");
    }
    refreshAuth();
  }, [refreshAuth]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      document.documentElement.classList.toggle("dark", next === "dark");
      localStorage.setItem("internpilot_theme", next);
      if (user) {
        fetch("/api/profile", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ theme_pref: next }),
        }).catch(() => {});
      }
      return next;
    });
  }, [user]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <AppContext.Provider
      value={{
        user,
        profile,
        hasResume,
        activeResume,
        unreadNotifications,
        demoMode,
        loadingAuth,
        refreshAuth,
        theme,
        toggleTheme,
        commandOpen,
        setCommandOpen,
      }}
    >
      <TooltipPrimitive.Provider delayDuration={180}>
        {children}
        <CommandPalette />
        <Toaster
          position="bottom-right"
          richColors
          theme={theme}
          toastOptions={{
            className: "glass-panel !rounded-2xl !text-sm",
          }}
        />
      </TooltipPrimitive.Provider>
    </AppContext.Provider>
  );
}
