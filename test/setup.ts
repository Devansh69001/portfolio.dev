import { applyD1Migrations } from "cloudflare:test";
import { env } from "cloudflare:workers";
import { beforeEach } from "vitest";

beforeEach(async () => {
  // @ts-expect-error TEST_MIGRATIONS injected by vitest.config.ts
  await applyD1Migrations(env.DB, env.TEST_MIGRATIONS);
});
