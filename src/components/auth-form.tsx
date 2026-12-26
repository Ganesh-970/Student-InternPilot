"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, Mail, Sparkles, User, X } from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/app-shell";
import { useApp } from "@/components/providers";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function AuthForm({ mode }: { mode: "login" | "signup" | "forgot" }) {
  const router = useRouter();
  const { refreshAuth, demoMode } = useApp();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  // Working Google Sign-In modal for zero-key local mode
  const [googleOpen, setGoogleOpen] = useState(false);
  const [googleEmail, setGoogleEmail] = useState("");
  const [googleName, setGoogleName] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMsg(null);
    setSubmitting(true);

    try {
      const endpoint =
        mode === "signup"
          ? "/api/auth/signup"
          : mode === "login"
          ? "/api/auth/login"
          : "/api/auth/forgot";

      const payload =
        mode === "signup"
          ? { full_name: fullName, email, password, remember_me: rememberMe }
          : mode === "login"
          ? { email, password, remember_me: rememberMe }
          : { email };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Authentication failed. Please try again.");
        return;
      }

      if (mode === "forgot") {
        setInfoMsg(data.message);
        return;
      }

      await refreshAuth();
      toast.success(
        mode === "signup"
          ? "Account created! Pick your country & state to begin."
          : "Welcome back!"
      );
      router.push(data.redirectTo ?? "/dashboard");
    } catch {
      setError("Network error. Please check that the server is running.");
    } finally {
      setSubmitting(false);
    }
  };

  const quickDemoLogin = async (demoEmail: string, demoPass: string, label: string) => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: demoEmail, password: demoPass, remember_me: true }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Demo login failed");
        return;
      }
      await refreshAuth();
      toast.success(`Signed in as ${label}`);
      router.push(data.redirectTo ?? "/dashboard");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleClick = async () => {
    setError(null);
    const supabase = createSupabaseBrowserClient();
    if (supabase && process.env.NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED === "true") {
      const { error: oauthErr } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
        },
      });
      if (oauthErr) {
        setError(oauthErr.message);
      }
      return;
    }
    // Open functional Google Account Sign-In sheet in zero-key local mode
    setGoogleOpen(true);
  };

  const submitGoogleAccount = async (e?: React.FormEvent, preset?: { email: string; name: string }) => {
    e?.preventDefault();
    const gEmail = preset?.email ?? googleEmail.trim();
    const gName = preset?.name ?? (googleName.trim() || gEmail.split("@")[0]);
    if (!gEmail) return;

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: gEmail, full_name: gName }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Google sign-in failed");
        return;
      }
      setGoogleOpen(false);
      await refreshAuth();
      toast.success(`Signed in with Google as ${gName}!`);
      router.push(data.redirectTo ?? "/onboarding");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-background relative overflow-hidden">
      <div className="pointer-events-none fixed inset-0 bg-grid-pattern opacity-70 -z-10" />

      <div className="mb-8">
        <BrandLogo />
      </div>

      <div className="w-full max-w-md glass-panel rounded-3xl p-7 sm:p-8 border border-border/80 space-y-6 animate-pop-in">
        <div className="space-y-1.5 text-center">
          <h1 className="font-display text-2xl font-bold">
            {mode === "signup"
              ? "Create your student account"
              : mode === "login"
              ? "Welcome back"
              : "Reset your password"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {mode === "signup"
              ? "Select your country & state next — verified official roles only."
              : mode === "login"
              ? "Sign in to access your internships and tracker."
              : "We'll send you a secure reset link."}
          </p>
        </div>

        {demoMode && mode !== "forgot" && (
          <div className="rounded-2xl bg-rose-950/35 border border-rose-500/25 p-3.5 space-y-2">
            <div className="text-xs font-medium text-rose-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Quick Demo Access
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => quickDemoLogin("demo@internpilot.dev", "DemoPass123!", "Aarav (Student)")}
                className="px-3 py-2 rounded-xl bg-secondary hover:bg-rose-500/15 border border-border hover:border-rose-500/35 text-xs font-semibold"
              >
                Demo Student
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => quickDemoLogin("admin@internpilot.dev", "AdminPass123!", "Admin")}
                className="px-3 py-2 rounded-xl bg-secondary hover:bg-rose-500/15 border border-border hover:border-rose-500/35 text-xs font-semibold"
              >
                Demo Admin
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-rose-500/15 border border-rose-500/35 px-3.5 py-2.5 text-xs text-rose-200">
            {error}
          </div>
        )}
        {infoMsg && (
          <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/35 px-3.5 py-2.5 text-xs text-emerald-200">
            {infoMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-muted-foreground">Full name</span>
              <div className="relative">
                <User className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aarav Mehta"
                  className="w-full h-11 pl-10 pr-4 rounded-xl bg-secondary/70 border border-border text-sm outline-none focus:border-rose-500"
                />
              </div>
            </label>
          )}

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-muted-foreground">Email address</span>
            <div className="relative">
              <Mail className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@university.edu"
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-secondary/70 border border-border text-sm outline-none focus:border-rose-500"
              />
            </div>
          </label>

          {mode !== "forgot" && (
            <label className="block space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">Password</span>
                {mode === "login" && (
                  <Link href="/forgot-password" className="text-xs text-rose-400 hover:underline">
                    Forgot?
                  </Link>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  required
                  type="password"
                  minLength={mode === "signup" ? 8 : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === "signup" ? "At least 8 characters" : "••••••••"}
                  className="w-full h-11 pl-10 pr-4 rounded-xl bg-secondary/70 border border-border text-sm outline-none focus:border-rose-500"
                />
              </div>
            </label>
          )}

          {mode !== "forgot" && (
            <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded accent-rose-500"
              />
              Remember me for 30 days
            </label>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full gradient-btn h-11 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {submitting
              ? "Please wait..."
              : mode === "signup"
              ? "Create account"
              : mode === "login"
              ? "Sign in"
              : "Send reset link"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {mode !== "forgot" && (
          <>
            <div className="relative text-center text-xs text-muted-foreground">
              <span className="bg-card px-3 relative z-10">or</span>
              <div className="border-t border-border absolute inset-x-0 top-1/2" />
            </div>

            <button
              type="button"
              onClick={handleGoogleClick}
              disabled={submitting}
              className="w-full h-11 rounded-xl border border-border bg-secondary/50 hover:bg-secondary hover:border-rose-500/40 text-sm font-medium flex items-center justify-center gap-2.5"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.2.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z"/>
              </svg>
              Continue with Google
            </button>
          </>
        )}

        <p className="text-center text-xs text-muted-foreground">
          {mode === "signup" ? (
            <>
              Already have an account?{" "}
              <Link href="/login" className="text-rose-400 font-medium hover:underline">
                Sign in
              </Link>
            </>
          ) : (
            <>
              New here?{" "}
              <Link href="/signup" className="text-rose-400 font-medium hover:underline">
                Create a free account
              </Link>
            </>
          )}
        </p>
      </div>

      {/* Working Google Sign-In Modal for zero-key local mode */}
      {googleOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setGoogleOpen(false)}
        >
          <div
            className="glass-panel rounded-3xl max-w-sm w-full p-6 border border-rose-500/30 space-y-5 animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display font-bold text-lg">Sign in with Google</h2>
                <p className="text-xs text-muted-foreground">
                  Choose or enter your Google email to sign in instantly. (Switches to live Supabase OAuth automatically when configured.)
                </p>
              </div>
              <button
                onClick={() => setGoogleOpen(false)}
                className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                submitGoogleAccount(undefined, {
                  email: "student.google@gmail.com",
                  name: "Google Student",
                })
              }
              disabled={submitting}
              className="w-full p-3 rounded-xl border border-border bg-secondary/60 hover:border-rose-500/45 flex items-center gap-3 text-left"
            >
              <div className="w-8 h-8 rounded-full bg-rose-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                GS
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold">Google Student</div>
                <div className="text-[11px] text-muted-foreground truncate">student.google@gmail.com</div>
              </div>
            </button>

            <form onSubmit={(e) => submitGoogleAccount(e)} className="space-y-3 pt-2 border-t border-border/60">
              <input
                required
                value={googleName}
                onChange={(e) => setGoogleName(e.target.value)}
                placeholder="Your full name"
                className="w-full h-10 px-3.5 rounded-xl bg-secondary/70 border border-border text-xs outline-none focus:border-rose-500"
              />
              <input
                required
                type="email"
                value={googleEmail}
                onChange={(e) => setGoogleEmail(e.target.value)}
                placeholder="yourname@gmail.com"
                className="w-full h-10 px-3.5 rounded-xl bg-secondary/70 border border-border text-xs outline-none focus:border-rose-500"
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full gradient-btn h-10 rounded-xl text-xs font-semibold"
              >
                {submitting ? "Signing in..." : "Continue as this Google account"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
