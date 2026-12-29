import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/worker/index.ts" with { type: "cf-worker" };

const LOCAL_D1_ID = "00000000-0000-4000-8000-000000000001";

// R2 must first be enabled in the Cloudflare dashboard. Until then the live site runs without
// it: committed images work, and only CMS file uploads are off. Set to true once R2 is enabled.
const PRODUCTION_R2_ENABLED: boolean = false;

export default defineConfig((ctx) => ({
  worker: {
    name: "portfolio",
    compatibilityDate: "2026-12-28",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint,
    // Otherwise every older version stays reachable at its own address, with the live database.
    previewUrls: false,
    assets: {
      notFoundHandling: "single-page-application",
      runWorkerFirst: ["/api/*", "/media/*", "/audio/*"],
    },
    observability: {
      enabled: true,
      logs: { enabled: true, headSamplingRate: 1 },
      traces: { enabled: true, headSamplingRate: 0.1 },
    },
    env: {
      ASSETS: bindings.assets(),
      DB: bindings.d1({
        name: "portfolio-db",
        ...(ctx.mode !== "production" ? { id: LOCAL_D1_ID } : {}),
      }),
      ...(ctx.mode !== "production" || PRODUCTION_R2_ENABLED
        ? { MEDIA_BUCKET: bindings.r2({ name: "portfolio-media" }) }
        : {}),
      ADMIN_SETUP_TOKEN: bindings.secret(),
    },
  },
}));
