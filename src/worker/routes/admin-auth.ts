import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { adminLoginSchema, adminSetupSchema } from "@shared/schemas";
import {
  attachSessionCookie,
  checkLoginRateLimit,
  clearSessionCookie,
  clientAddress,
  createAdminSession,
  getAdminFromRequest,
  recordFailedLoginAttempt,
  resetLoginAttempts,
} from "../lib/auth.ts";
import { constantTimeEqual, hashPassword, rejectPassword, verifyPassword } from "../lib/crypto.ts";
import { logActivity, type WorkerBindings } from "../lib/db.ts";

/** Wrong setup tokens one address may try per 15-minute window. */
const SETUP_MAX_PER_WINDOW = 5;

export const adminAuthRoutes = new Hono<{ Bindings: WorkerBindings }>()
  .get("/api/admin/auth/status", async (c) => {
    const countRow = await c.env.DB.prepare("SELECT COUNT(*) AS cnt FROM admin_users").first<{
      cnt: number;
    }>();
    const admin = await getAdminFromRequest(c);
    return c.json({
      initialized: Number(countRow?.cnt ?? 0) > 0,
      authenticated: admin !== null,
    });
  })
  .get("/api/admin/auth/me", async (c) => {
    const admin = await getAdminFromRequest(c);
    if (!admin) {
      return c.json({ error: "Unauthorized" }, 401);
    }
    return c.json({ id: admin.id, email: admin.email });
  })
  .post("/api/admin/auth/setup", zValidator("json", adminSetupSchema), async (c) => {
    const countRow = await c.env.DB.prepare("SELECT COUNT(*) AS cnt FROM admin_users").first<{
      cnt: number;
    }>();
    if (Number(countRow?.cnt ?? 0) > 0) {
      return c.json({ error: "Admin account is already initialized." }, 403);
    }

    const expectedToken = c.env.ADMIN_SETUP_TOKEN;
    if (!expectedToken) {
      return c.json(
        {
          error:
            "ADMIN_SETUP_TOKEN is not configured on the server. Set it in .dev.vars or Cloudflare Worker secrets.",
        },
        503,
      );
    }

    const limiterKey = `setup:${clientAddress(c)}`;
    const rate = await checkLoginRateLimit(c.env.DB, limiterKey, SETUP_MAX_PER_WINDOW);
    if (!rate.allowed) {
      return c.json(
        { error: `Too many attempts. Try again in ${rate.retryAfterSeconds ?? 60} seconds.` },
        429,
      );
    }

    const { email, password, setupToken } = c.req.valid("json");
    const tokenMatches = await constantTimeEqual(setupToken, expectedToken);
    if (!tokenMatches) {
      await recordFailedLoginAttempt(c.env.DB, limiterKey);
      return c.json({ error: "Invalid setup token." }, 403);
    }

    const userId = crypto.randomUUID();
    const normalizedEmail = email.toLowerCase();
    const { hashHex, saltHex } = await hashPassword(password);

    // The condition keeps two simultaneous requests from creating two owners.
    const created = await c.env.DB.prepare(
      `INSERT INTO admin_users (id, email, password_hash, password_salt)
       SELECT ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM admin_users)`,
    )
      .bind(userId, normalizedEmail, hashHex, saltHex)
      .run();
    if (created.meta.changes !== 1) {
      return c.json({ error: "Admin account is already initialized." }, 403);
    }

    const session = await createAdminSession(c.env.DB, userId);
    attachSessionCookie(c, session.token);

    await logActivity(c.env.DB, "admin_user", userId, "initialized", `Admin initialized (${normalizedEmail})`);

    return c.json({ ok: true, admin: { id: userId, email: normalizedEmail } }, 201);
  })
  .post("/api/admin/auth/login", zValidator("json", adminLoginSchema), async (c) => {
    const clientIp = clientAddress(c);
    const rate = await checkLoginRateLimit(c.env.DB, clientIp);
    if (!rate.allowed) {
      return c.json(
        {
          error: `Too many failed login attempts. Try again in ${rate.retryAfterSeconds ?? 60} seconds.`,
        },
        429,
      );
    }

    const { email, password } = c.req.valid("json");
    const normalizedEmail = email.toLowerCase();

    const user = await c.env.DB.prepare(
      "SELECT id, email, password_hash, password_salt FROM admin_users WHERE email = ?",
    )
      .bind(normalizedEmail)
      .first<{
        id: string;
        email: string;
        password_hash: string;
        password_salt: string;
      }>();

    const valid = user
      ? await verifyPassword(password, user.password_hash, user.password_salt)
      : await rejectPassword(password);
    if (!user || !valid) {
      await recordFailedLoginAttempt(c.env.DB, clientIp);
      return c.json({ error: "Invalid email or password." }, 401);
    }

    await resetLoginAttempts(c.env.DB, clientIp);
    const session = await createAdminSession(c.env.DB, user.id);
    attachSessionCookie(c, session.token);

    return c.json({ ok: true, admin: { id: user.id, email: user.email } });
  })
  .post("/api/admin/auth/logout", async (c) => {
    const admin = await getAdminFromRequest(c);
    if (admin) {
      await c.env.DB.prepare("DELETE FROM admin_sessions WHERE id = ?")
        .bind(admin.sessionId)
        .run();
    }
    clearSessionCookie(c);
    return c.json({ ok: true });
  });
