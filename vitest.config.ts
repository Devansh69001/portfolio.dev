import path from "node:path";
import { cloudflareTest, readD1Migrations } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig(async () => {
  const migrationsPath = path.join(import.meta.dirname, "migrations");
  const migrations = await readD1Migrations(migrationsPath);

  return {
    resolve: {
      alias: {
        "@shared": path.resolve(import.meta.dirname, "./src/shared"),
        "@client": path.resolve(import.meta.dirname, "./src/client"),
        "@worker": path.resolve(import.meta.dirname, "./src/worker"),
      },
    },
    test: {
      setupFiles: ["./test/setup.ts"],
    },
    plugins: [
      cloudflareTest({
        config: true,
        miniflare: {
          bindings: {
            TEST_MIGRATIONS: migrations,
            ADMIN_SETUP_TOKEN: "test-setup-token-12345",
          },
        },
      }),
    ],
  };
});
