import crypto from "crypto";
import { cookies } from "next/headers";
import { APP_CONFIG } from "./config";
import { hashToken, mutateDb, readDb } from "./db/local-store";
import type { Profile, UserAccount } from "./types";

export const SESSION_COOKIE_NAME = "internpilot_session";

export interface SessionContext {
  user: Pick<UserAccount, "id" | "email" | "role">;
  profile: Profile;
  sessionId: string;
}

export async function createDbSession(
  userId: string,
  rememberMe: boolean,
  userAgent?: string
): Promise<{ token: string; expiresAt: Date }> {
  const token = crypto.randomBytes(32).toString("base64url");
  const tokenHash = hashToken(token);
  const days = rememberMe ? APP_CONFIG.REMEMBER_ME_DAYS : APP_CONFIG.STANDARD_SESSION_DAYS;
  const expiresAt = new Date(Date.now() + days * 86400000);
  const now = new Date().toISOString();

  mutateDb((db) => {
    // Prune expired sessions opportunistically
    db.sessions = db.sessions.filter((s) => new Date(s.expires_at).getTime() > Date.now());
    db.sessions.push({
      id: `sess_${crypto.randomUUID()}`,
      user_id: userId,
      token_hash: tokenHash,
      remember_me: rememberMe,
      expires_at: expiresAt.toISOString(),
      created_at: now,
      last_used_at: now,
      user_agent: userAgent,
    });
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: (process.env.NEXT_PUBLIC_APP_URL ?? "").startsWith("https://"),
    path: "/",
    expires: expiresAt,
  });

  return { token, expiresAt };
}

export async function destroyCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (token) {
    const tokenHash = hashToken(token);
    mutateDb((db) => {
      db.sessions = db.sessions.filter((s) => s.token_hash !== tokenHash);
    });
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getSessionContext(): Promise<SessionContext | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const tokenHash = hashToken(token);
  const db = readDb();
  const session = db.sessions.find((s) => s.token_hash === tokenHash);
  if (!session) return null;
  if (new Date(session.expires_at).getTime() <= Date.now()) {
    mutateDb((d) => {
      d.sessions = d.sessions.filter((s) => s.id !== session.id);
    });
    return null;
  }

  const user = db.users.find((u) => u.id === session.user_id);
  const profile = db.profiles.find((p) => p.user_id === session.user_id);
  if (!user || !profile) return null;

  // Daily streak check (only mutate once per day)
  const today = new Date().toISOString().slice(0, 10);
  if (profile.last_active_date !== today) {
    mutateDb((d) => {
      const p = d.profiles.find((x) => x.user_id === user.id);
      if (p) {
        const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
        p.streak_days = p.last_active_date === yesterday ? (p.streak_days || 0) + 1 : 1;
        p.last_active_date = today;
      }
      const s = d.sessions.find((x) => x.id === session.id);
      if (s) s.last_used_at = new Date().toISOString();
    });
  }

  return {
    user: { id: user.id, email: user.email, role: user.role },
    profile,
    sessionId: session.id,
  };
}
