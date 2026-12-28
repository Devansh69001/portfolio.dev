import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/worker/index.ts" with { type: "cf-worker" };

const LOCAL_D1_ID = "00000000-0000-4000-8000-000000000001";

export default defineConfig((ctx) => ({
  worker: {
    name: "storybook-portfolio",
    compatibilityDate: "2026-12-28",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint,
    assets: {
      notFoundHandling: "single-page-application",
      runWorkerFirst: ["/api/*", "/media/*"],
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
      MEDIA_BUCKET: bindings.r2({ name: "portfolio-media" }),
      ADMIN_SETUP_TOKEN: bindings.secret(),
    },
  },
}));
