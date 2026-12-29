import { env, exports } from "cloudflare:workers";
import { describe, expect, it } from "vitest";
import app from "../src/worker/index.ts";

const send = (path: string, body: unknown, ip: string) =>
  exports.default.fetch(
    new Request(`https://example.com${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "cf-connecting-ip": ip },
      body: JSON.stringify(body),
    }),
  );
const owner = { email: "owner@example.com", password: "VeryStrongPassword!2026" };
const setup = (setupToken: string, ip: string, email = owner.email) =>
  send("/api/admin/auth/setup", { ...owner, email, setupToken }, ip);

describe("Admin security", () => {
  it("refuses every admin route without a login", async () => {
    const open = ["status", "me", "setup", "login", "logout"].map((name) => `/api/admin/auth/${name}`);
    const routes = app.routes.filter(
      ({ method, path }) => method !== "ALL" && path.startsWith("/api/admin/") && !open.includes(path),
    );
    expect(routes.length).toBeGreaterThan(30);
    for (const { method, path } of routes) {
      const url = `https://example.com${path.replace(/:\w+(\{[^}]*\})?/g, "some-id")}`;
      const res = await exports.default.fetch(new Request(url, { method }));
      expect(res.status, `${method} ${path}`).toBe(401);
      expect(res.headers.get("cache-control"), `${method} ${path}`).toBe("no-store");
    }
  });

  it("limits guesses of the setup token, without blocking the owner's address", async () => {
    for (let i = 0; i < 5; i++) expect((await setup("wrong", "198.51.100.1")).status).toBe(403);
    expect((await setup("test-setup-token-12345", "198.51.100.1")).status).toBe(429);
    expect((await setup("test-setup-token-12345", "198.51.100.2")).status).toBe(201);
  });

  it("creates only one owner when two requests arrive together", async () => {
    await env.DB.prepare("DELETE FROM admin_users").run();
    const results = await Promise.all(
      ["a@example.com", "b@example.com"].map((email, i) =>
        setup("test-setup-token-12345", `198.51.100.${i + 10}`, email),
      ),
    );
    expect(results.map((res) => res.status).sort()).toEqual([201, 403]);
    const row = await env.DB.prepare("SELECT COUNT(*) AS n FROM admin_users").first<{ n: number }>();
    expect(row!.n).toBe(1);
  });

  it("counts one IPv6 network as one visitor when it limits logins", async () => {
    const login = (ip: string) =>
      send("/api/admin/auth/login", { email: "nobody@example.com", password: "wrong-password" }, ip);
    for (let i = 0; i < 10; i++) expect((await login(`2001:db8:1:2::${i + 1}`)).status).toBe(401);
    expect((await login("2001:db8:1:2:ffff::9")).status).toBe(429);
    expect((await login("2001:db8:1:3::1")).status).toBe(401);
  });
});
