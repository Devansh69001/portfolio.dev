import { Hono } from "hono";
import type { WorkerBindings } from "./lib/db.ts";
import { adminAuthRoutes } from "./routes/admin-auth.ts";
import { adminCmsRoutes } from "./routes/admin-cms.ts";
import { audioRoutes } from "./routes/audio.ts";
import { publicRoutes } from "./routes/public.ts";

const app = new Hono<{ Bindings: WorkerBindings }>();

app.use("*", async (c, next) => {
  const start = Date.now();
  await next();
  const url = new URL(c.req.url);
  if (url.pathname.startsWith("/api/")) {
    console.log(
      JSON.stringify({
        message: "api_request",
        method: c.req.method,
        path: url.pathname,
        status: c.res.status,
        durationMs: Date.now() - start,
      }),
    );
  }
  if (url.pathname.startsWith("/api/admin/")) c.header("Cache-Control", "no-store");
  c.header("X-Content-Type-Options", "nosniff");
  c.header("Referrer-Policy", "strict-origin-when-cross-origin");
  c.header("X-Frame-Options", url.pathname.startsWith("/media/") ? "SAMEORIGIN" : "DENY");
});

app.onError((err, c) => {
  const url = new URL(c.req.url);
  console.error(
    JSON.stringify({
      message: "unhandled_worker_error",
      path: url.pathname,
      error: err instanceof Error ? err.message : String(err),
    }),
  );
  return c.json({ error: "Internal server error" }, 500);
});

const routes = app
  .route("/", publicRoutes)
  .route("/", audioRoutes)
  .route("/", adminAuthRoutes)
  .route("/", adminCmsRoutes)
  .all("*", (c) => {
    return c.env.ASSETS.fetch(c.req.raw);
  });

export type AppType = typeof routes;
export default routes;
