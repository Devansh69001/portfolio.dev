import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { contactSubmitSchema } from "@shared/schemas";
import {
  checkLoginRateLimit,
  getAdminFromRequest,
  recordFailedLoginAttempt,
} from "../lib/auth.ts";
import {
  fetchProjectsWithImages,
  fetchPublicPortfolio,
  logActivity,
  type WorkerBindings,
} from "../lib/db.ts";

/** Messages one address may send per 15-minute window. */
const CONTACT_MAX_PER_WINDOW = 5;

export const publicRoutes = new Hono<{ Bindings: WorkerBindings }>()
  .get("/api/health", async (c) => {
    let d1Status: "connected" | "error" = "error";
    try {
      const row = await c.env.DB.prepare("SELECT 1 AS ok").first<{ ok: number }>();
      if (row?.ok === 1) d1Status = "connected";
    } catch {
      d1Status = "error";
    }
    // File storage is optional: without it only CMS uploads are off.
    const r2Status = c.env.MEDIA_BUCKET ? "connected" : "disabled";
    const ok = d1Status === "connected";
    return c.json(
      {
        ok,
        layers: {
          worker: "connected",
          d1: d1Status,
          r2: r2Status,
        },
        timestamp: new Date().toISOString(),
      },
      ok ? 200 : 503,
    );
  })
  .get("/api/portfolio", async (c) => {
    const payload = await fetchPublicPortfolio(c.env.DB);
    c.header("Cache-Control", "no-store");
    return c.json(payload);
  })
  .get("/api/projects/:slug", async (c) => {
    const slug = c.req.param("slug");
    const projects = await fetchProjectsWithImages(c.env.DB, true);
    const project = projects.find((item) => item.slug === slug);
    if (!project) {
      return c.json({ error: "Project not found" }, 404);
    }
    c.header("Cache-Control", "no-store");
    return c.json(project);
  })
  .post("/api/contact", zValidator("json", contactSubmitSchema), async (c) => {
    const input = c.req.valid("json");
    if (input.websiteTrap && input.websiteTrap.length > 0) {
      return c.json({ ok: true, id: "ignored" }, 201);
    }

    // Shares the login limiter's table; the prefix keeps the two counters apart.
    const limiterKey = `contact:${c.req.header("cf-connecting-ip") ?? "local"}`;
    const rate = await checkLoginRateLimit(c.env.DB, limiterKey, CONTACT_MAX_PER_WINDOW);
    if (!rate.allowed) {
      c.header("Retry-After", String(rate.retryAfterSeconds ?? 60));
      return c.json({ error: "Too many messages from this address. Please try again later." }, 429);
    }
    await recordFailedLoginAttempt(c.env.DB, limiterKey);

    const id = crypto.randomUUID();
    await c.env.DB.prepare(
      "INSERT INTO contact_messages (id, name, email, message, is_read) VALUES (?, ?, ?, ?, 0)",
    )
      .bind(id, input.name, input.email, input.message)
      .run();

    await logActivity(c.env.DB, "contact_message", id, "created", `New message from ${input.name}`);

    if (c.env.CONTACT_WEBHOOK_URL) {
      c.executionCtx.waitUntil(
        fetch(c.env.CONTACT_WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id,
            name: input.name,
            email: input.email,
            message: input.message,
            receivedAt: new Date().toISOString(),
          }),
        }).catch((err) => {
          console.error(
            JSON.stringify({
              message: "contact webhook delivery failed",
              error: err instanceof Error ? err.message : String(err),
            }),
          );
        }),
      );
    }

    return c.json({ ok: true, id }, 201);
  })
  .get("/media/:key{.+}", async (c) => {
    const rawKey = decodeURIComponent(c.req.param("key"));
    if (!rawKey || rawKey.includes("..") || rawKey.startsWith("/")) {
      return c.json({ error: "Invalid media key" }, 400);
    }

    const assetRow = await c.env.DB.prepare(
      "SELECT key, mime_type, is_public FROM media_assets WHERE key = ?",
    )
      .bind(rawKey)
      .first<{ key: string; mime_type: string; is_public: number }>();

    if (assetRow && assetRow.is_public === 0) {
      const admin = await getAdminFromRequest(c);
      if (!admin) {
        return c.json({ error: "Not found" }, 404);
      }
    }

    const bucket = c.env.MEDIA_BUCKET;
    if (!bucket) return c.json({ error: "Media not found" }, 404);

    const hasRange = c.req.header("range") !== undefined;
    const object = await bucket.get(rawKey, {
      onlyIf: c.req.raw.headers,
      ...(hasRange ? { range: c.req.raw.headers } : {}),
    });

    if (!object) {
      return c.json({ error: "Media not found" }, 404);
    }

    if (!("body" in object) || object.body === null) {
      return new Response(null, { status: 304 });
    }

    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set("etag", object.httpEtag);
    headers.set("X-Content-Type-Options", "nosniff");
    if (assetRow?.mime_type === "application/pdf") {
      // "sandbox" here stops the browser's built-in PDF viewer, so previews stayed blank.
      headers.set("Content-Security-Policy", "frame-ancestors 'self'");
    }
    headers.set(
      "Cache-Control",
      assetRow?.is_public === 0 ? "private, no-store" : "public, max-age=31536000, immutable",
    );

    const status = hasRange && object.range ? 206 : 200;
    if (status === 206 && object.range && "offset" in object.range && "length" in object.range) {
      const start = object.range.offset ?? 0;
      const len = object.range.length ?? 0;
      const end = len > 0 ? start + len - 1 : object.size - 1;
      headers.set("Content-Range", `bytes ${start}-${end}/${object.size}`);
    }

    return new Response(object.body, { status, headers });
  });
