import type { Context, Next } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { generateRandomHex, sha256Hex } from "./crypto.ts";
import type { WorkerBindings } from "./db.ts";

export const SESSION_COOKIE_NAME = "storybook_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
const RATE_LIMIT_MAX_ATTEMPTS = 10;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;

export interface AuthenticatedAdmin {
  id: string;
  email: string;
  sessionId: string;
}

export type AdminContextVariables = {
  admin: AuthenticatedAdmin;
};

export async function createAdminSession(
  db: D1Database,
  userId: string,
): Promise<{ token: string; expiresAt: string }> {
  const token = generateRandomHex(32);
  const tokenHash = await sha256Hex(token);
  const sessionId = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000).toISOString();

  await db
    .prepare("INSERT INTO admin_sessions (id, user_id, token_hash, expires_at) VALUES (?, ?, ?, ?)")
    .bind(sessionId, userId, tokenHash, expiresAt)
    .run();

  return { token, expiresAt };
}

export function attachSessionCookie(c: Context, token: string): void {
  const isHttps = new URL(c.req.url).protocol === "https:";
  setCookie(c, SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: "Lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearSessionCookie(c: Context): void {
  const isHttps = new URL(c.req.url).protocol === "https:";
  deleteCookie(c, SESSION_COOKIE_NAME, {
    httpOnly: true,
    secure: isHttps,
    sameSite: "Lax",
    path: "/",
  });
}

export async function getAdminFromRequest<E extends { Bindings: WorkerBindings }>(
  c: Context<E>,
): Promise<AuthenticatedAdmin | null> {
  const token = getCookie(c, SESSION_COOKIE_NAME);
  if (!token) return null;

  const tokenHash = await sha256Hex(token);
  const row = await c.env.DB.prepare(
    `SELECT s.id AS session_id, s.expires_at, u.id AS user_id, u.email
     FROM admin_sessions s
     INNER JOIN admin_users u ON u.id = s.user_id
     WHERE s.token_hash = ?`,
  )
    .bind(tokenHash)
    .first<{
      session_id: string;
      expires_at: string;
      user_id: string;
      email: string;
    }>();

  if (!row) return null;

  if (Date.parse(row.expires_at) <= Date.now()) {
    await c.env.DB.prepare("DELETE FROM admin_sessions WHERE id = ?").bind(row.session_id).run();
    return null;
  }

  return {
    id: row.user_id,
    email: row.email,
    sessionId: row.session_id,
  };
}

export async function requireAdmin(
  c: Context<{ Bindings: WorkerBindings; Variables: AdminContextVariables }>,
  next: Next,
): Promise<Response | void> {
  const admin = await getAdminFromRequest(c);
  if (!admin) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  c.set("admin", admin);
  await next();
}

/**
 * The visitor's address for rate limits. One IPv6 user controls a whole /64 block, so counting
 * single IPv6 addresses would allow endless new attempts.
 */
export function clientAddress(c: Context): string {
  const ip = c.req.header("cf-connecting-ip") ?? "local";
  if (!ip.includes(":") || ip.includes(".")) return ip;
  const [head = "", tail] = ip.split("::");
  const start = head.split(":").filter(Boolean);
  const end = tail?.split(":").filter(Boolean) ?? [];
  const zeros = Array.from({ length: Math.max(8 - start.length - end.length, 0) }, () => "0");
  return [...start, ...zeros, ...end].slice(0, 4).join(":");
}

export async function checkLoginRateLimit(
  db: D1Database,
  clientIp: string,
  maxAttempts = RATE_LIMIT_MAX_ATTEMPTS,
): Promise<{ allowed: boolean; retryAfterSeconds?: number }> {
  const ipHash = await sha256Hex(clientIp || "local");
  const row = await db
    .prepare("SELECT attempt_count, window_start FROM login_attempts WHERE ip_hash = ?")
    .bind(ipHash)
    .first<{ attempt_count: number; window_start: string }>();

  if (!row) return { allowed: true };

  const elapsed = Date.now() - Date.parse(row.window_start);
  if (elapsed > RATE_LIMIT_WINDOW_MS) {
    await db.prepare("DELETE FROM login_attempts WHERE ip_hash = ?").bind(ipHash).run();
    return { allowed: true };
  }

  if (row.attempt_count >= maxAttempts) {
    const retryAfterSeconds = Math.ceil((RATE_LIMIT_WINDOW_MS - elapsed) / 1000);
    return { allowed: false, retryAfterSeconds };
  }

  return { allowed: true };
}

export async function recordFailedLoginAttempt(db: D1Database, clientIp: string): Promise<void> {
  const ipHash = await sha256Hex(clientIp || "local");
  const nowIso = new Date().toISOString();
  const row = await db
    .prepare("SELECT attempt_count, window_start FROM login_attempts WHERE ip_hash = ?")
    .bind(ipHash)
    .first<{ attempt_count: number; window_start: string }>();

  if (!row || Date.now() - Date.parse(row.window_start) > RATE_LIMIT_WINDOW_MS) {
    await db
      .prepare(
        "INSERT OR REPLACE INTO login_attempts (ip_hash, attempt_count, window_start) VALUES (?, 1, ?)",
      )
      .bind(ipHash, nowIso)
      .run();
    return;
  }

  await db
    .prepare("UPDATE login_attempts SET attempt_count = attempt_count + 1 WHERE ip_hash = ?")
    .bind(ipHash)
    .run();
}

export async function resetLoginAttempts(db: D1Database, clientIp: string): Promise<void> {
  const ipHash = await sha256Hex(clientIp || "local");
  await db.prepare("DELETE FROM login_attempts WHERE ip_hash = ?").bind(ipHash).run();
}
