import { env, exports } from "cloudflare:workers";
import { describe, expect, it } from "vitest";
import app from "../src/worker/index.ts";
import { isStaticAssetKey, mediaUrl, thumbUrl } from "../src/shared/placeholders.ts";
import type { PublicPortfolioPayload } from "../src/shared/types.ts";
import { EVENTS } from "../src/client/lib/eventsGallery.ts";

function extractSessionCookie(res: Response): string {
  const raw = res.headers.get("set-cookie");
  if (!raw) throw new Error("Expected set-cookie header");
  const pair = raw.split(";")[0];
  if (!pair) throw new Error("Invalid set-cookie format");
  return pair;
}

async function setupAndLoginAdmin(): Promise<string> {
  const statusRes = await exports.default.fetch(
    new Request("https://example.com/api/admin/auth/status"),
  );
  const status = (await statusRes.json()) as { initialized: boolean };

  if (!status.initialized) {
    const setupRes = await exports.default.fetch(
      new Request("https://example.com/api/admin/auth/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "owner@example.com",
          password: "VeryStrongPassword!2026",
          setupToken: "test-setup-token-12345",
        }),
      }),
    );
    expect(setupRes.status).toBe(201);
    return extractSessionCookie(setupRes);
  }

  const loginRes = await exports.default.fetch(
    new Request("https://example.com/api/admin/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "owner@example.com",
        password: "VeryStrongPassword!2026",
      }),
    }),
  );
  expect(loginRes.status).toBe(200);
  return extractSessionCookie(loginRes);
}

describe("Storybook Portfolio Worker + D1 + R2", () => {
  it("reports connected worker, D1, and R2 layers via /api/health", async () => {
    const res = await exports.default.fetch(new Request("https://example.com/api/health"));
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      ok: boolean;
      layers: { worker: string; d1: string; r2: string };
    };
    expect(body.ok).toBe(true);
    expect(body.layers).toEqual({
      worker: "connected",
      d1: "connected",
      r2: "connected",
    });
  });

  it("serves populated Devansh Gupta portfolio records cleanly from D1 migrations", async () => {
    const res = await exports.default.fetch(new Request("https://example.com/api/portfolio"));
    expect(res.status).toBe(200);
    const data = (await res.json()) as PublicPortfolioPayload;
    expect(data.profile.fullName).toBe("Devansh Gupta");
    expect(data.profile.professionalTitle).toContain("Artificial Intelligence & Data Science");
    expect(data.skills.length).toBe(13);
    expect(data.skills[0]?.name).toBe("Python");
    expect(data.projects.length).toBe(10);
    expect(data.projects.some((p) => p.slug === "icu-emergency-response-dashboard")).toBe(true);
    expect(data.projects.some((p) => p.slug === "ai-virtual-ceo-nceambt-2025")).toBe(true);
    expect(data.certificates.length).toBe(25);
    // Hidden until the issuer confirms it: no trace may reach the public payload.
    expect(JSON.stringify(data)).not.toMatch(/vodafone|\bvois\b/i);
    expect(data.certificates.some((c) => c.id === "cert-infosys-explore-ml")).toBe(true);
    expect(data.certificates.some((c) => c.id === "cert-infosys-jira")).toBe(true);
    expect(data.certificates.some((c) => c.id === "cert-mathworks-dl")).toBe(true);
  });

  it("ships every referenced image with the code, so no clone or deploy shows empty cards", async () => {
    // Keys only: the lazy glob lists the files that exist in public/ without loading them.
    const shipped = new Set(
      Object.keys(import.meta.glob("../public/portfolio/**/*.webp")).map((file) =>
        file.replace("../public", ""),
      ),
    );
    const res = await exports.default.fetch(new Request("https://example.com/api/portfolio"));
    const data = (await res.json()) as PublicPortfolioPayload;

    for (const cert of data.certificates) {
      expect(cert.fileKey, `${cert.id} has no file`).toBeTruthy();
      expect(cert.category, `${cert.id} has no category`).not.toBe("");
    }
    for (const project of data.projects) {
      expect(project.thumbnailKey, `${project.slug} has no thumbnail`).toBeTruthy();
      expect(project.images.length, `${project.slug} has no images`).toBeGreaterThan(0);
      for (const image of project.images) expect(image.caption).not.toBe("");
    }

    const keys = [
      data.profile.profileImageKey,
      ...data.certificates.map((c) => c.fileKey),
      ...data.projects.flatMap((p) => [p.thumbnailKey, ...p.images.map((i) => i.r2Key)]),
      ...data.achievements.map((a) => a.supportingImageKey),
      ...EVENTS.flatMap((event) => event.photos.map((photo) => photo.src)),
    ];
    for (const key of keys) {
      expect(isStaticAssetKey(key), `${key} is not a committed asset`).toBe(true);
      expect(shipped.has(mediaUrl(key)!), `missing file ${key}`).toBe(true);
      expect(shipped.has(thumbUrl(key)!), `missing thumbnail for ${key}`).toBe(true);
    }
  });

  it("maps only committed asset paths to static URLs and sends every other key to R2", () => {
    expect(mediaUrl("/portfolio/certificates/a.webp")).toBe("/portfolio/certificates/a.webp");
    expect(thumbUrl("/portfolio/certificates/a.webp")).toBe("/portfolio/certificates/a-thumb.webp");
    expect(mediaUrl("certificate/a.pdf")).toBe("/media/certificate%2Fa.pdf");
    expect(mediaUrl("//evil.example/a.webp")).toBe("/media/%2F%2Fevil.example%2Fa.webp");
    expect(mediaUrl("/portfolio/../secret")).toBe("/media/%2Fportfolio%2F..%2Fsecret");
    expect(mediaUrl(null)).toBeNull();
  });

  it("publishes the confirmed contact number and keeps it when an update omits it", async () => {
    const before = (await (
      await exports.default.fetch(new Request("https://example.com/api/portfolio"))
    ).json()) as PublicPortfolioPayload;
    expect(before.profile.phone).toBe("+91 8081991533");

    const cookie = await setupAndLoginAdmin();
    const { id: _id, updatedAt: _updatedAt, phone: _phone, ...withoutPhone } = before.profile;
    const put = (body: unknown) =>
      exports.default.fetch(
        new Request("https://example.com/api/admin/profile", {
          method: "PUT",
          headers: { "Content-Type": "application/json", Cookie: cookie },
          body: JSON.stringify(body),
        }),
      );
    const kept = await put(withoutPhone);
    expect(kept.status).toBe(200);
    expect(((await kept.json()) as { phone: string }).phone).toBe("+91 8081991533");
    expect((await put({ ...withoutPhone, phone: "javascript:alert(1)" })).status).toBe(400);
  });

  it("keeps the site working when file storage is not enabled", async () => {
    const withoutR2 = { ...env, MEDIA_BUCKET: undefined } as unknown as typeof env;
    const health = await app.fetch(new Request("https://example.com/api/health"), withoutR2);
    expect(health.status).toBe(200);
    expect(((await health.json()) as { layers: { r2: string } }).layers.r2).toBe("disabled");

    const portfolio = await app.fetch(new Request("https://example.com/api/portfolio"), withoutR2);
    expect(portfolio.status).toBe(200);
    const media = await app.fetch(new Request("https://example.com/media/a.pdf"), withoutR2);
    expect(media.status).toBe(404);

    const cookie = await setupAndLoginAdmin();
    const upload = await app.fetch(
      new Request("https://example.com/api/admin/media", {
        method: "POST",
        headers: { Cookie: cookie },
        body: new FormData(),
      }),
      withoutR2,
    );
    expect(upload.status).toBe(503);
    expect(((await upload.json()) as { error: string }).error).toContain("uploads are off");
  });

  it("drops honeypot messages and limits repeated contact messages per address", async () => {
    const send = (ip: string, extra: Record<string, string> = {}) =>
      exports.default.fetch(
        new Request("https://example.com/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json", "cf-connecting-ip": ip },
          body: JSON.stringify({
            name: "Visitor",
            email: "visitor@example.com",
            message: "Hello there",
            ...extra,
          }),
        }),
      );
    const count = async () =>
      (await env.DB.prepare("SELECT COUNT(*) AS n FROM contact_messages").first<{ n: number }>())!.n;

    const start = await count();
    const bot = await send("203.0.113.9", { websiteTrap: "https://spam.example" });
    expect(bot.status).toBe(201);
    expect(await count()).toBe(start);

    for (let i = 0; i < 5; i++) expect((await send("203.0.113.10")).status).toBe(201);
    const blocked = await send("203.0.113.10");
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("retry-after")).toBeTruthy();
    expect((await send("203.0.113.11")).status).toBe(201);
    expect(await count()).toBe(start + 6);
  });

  it("blocks unauthenticated requests to all protected admin endpoints", async () => {
    const endpoints = [
      ["GET", "/api/admin/overview"],
      ["GET", "/api/admin/profile"],
      ["PUT", "/api/admin/profile"],
      ["GET", "/api/admin/projects"],
      ["POST", "/api/admin/projects"],
      ["GET", "/api/admin/messages"],
    ] as const;

    for (const [method, path] of endpoints) {
      const res = await exports.default.fetch(
        new Request(`https://example.com${path}`, { method }),
      );
      expect(res.status).toBe(401);
    }
  });

  it("enforces secure one-time admin setup, login, and logout revocation", async () => {
    // Reject wrong setup token
    const badSetup = await exports.default.fetch(
      new Request("https://example.com/api/admin/auth/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "owner@example.com",
          password: "VeryStrongPassword!2026",
          setupToken: "wrong-token",
        }),
      }),
    );
    expect(badSetup.status).toBe(403);

    const cookie = await setupAndLoginAdmin();

    // Prevent second initialization
    const secondSetup = await exports.default.fetch(
      new Request("https://example.com/api/admin/auth/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "other@example.com",
          password: "VeryStrongPassword!2026",
          setupToken: "test-setup-token-12345",
        }),
      }),
    );
    expect(secondSetup.status).toBe(403);

    // Logout revokes session
    const logoutRes = await exports.default.fetch(
      new Request("https://example.com/api/admin/auth/logout", {
        method: "POST",
        headers: { Cookie: cookie },
      }),
    );
    expect(logoutRes.status).toBe(200);

    const meAfterLogout = await exports.default.fetch(
      new Request("https://example.com/api/admin/auth/me", {
        headers: { Cookie: cookie },
      }),
    );
    expect(meAfterLogout.status).toBe(401);

    // Wrong password rejected; valid login succeeds
    const badLogin = await exports.default.fetch(
      new Request("https://example.com/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "owner@example.com", password: "wrong-password" }),
      }),
    );
    expect(badLogin.status).toBe(401);

    const goodLogin = await exports.default.fetch(
      new Request("https://example.com/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "owner@example.com",
          password: "VeryStrongPassword!2026",
        }),
      }),
    );
    expect(goodLogin.status).toBe(200);
  });

  it("synchronizes Admin CRUD updates live to public portfolio while hiding drafts", async () => {
    const cookie = await setupAndLoginAdmin();

    // Update Profile
    const profUpdate = await exports.default.fetch(
      new Request("https://example.com/api/admin/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify({
          fullName: "Aria Sketch",
          professionalTitle: "Creative Technologist",
          shortIntro: "Building illustrated web worlds.",
          aboutHeading: "About Aria",
          aboutDescription: "Sketchbook engineer.",
          myJourney: "Step 1\nStep 2",
          myInterests: "Ink, WebGL",
          location: "Studio",
          availabilityStatus: "Open for collaborations",
          email: "aria@example.com",
          profileImageKey: null,
          profileImageCrop: { x: 50, y: 50, zoom: 1 },
          resumeFileKey: null,
          resumeFileName: null,
          heroCtaLabel: "Enter My World",
        }),
      }),
    );
    expect(profUpdate.status).toBe(200);

    // Create published + unpublished project
    const pubProj = await exports.default.fetch(
      new Request("https://example.com/api/admin/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify({
          slug: "live-sketch-app",
          title: "Live Sketch App",
          description: "Publicly visible project",
          technologies: ["React", "Cloudflare Workers"],
          thumbnailKey: null,
          videoUrl: "",
          liveUrl: "https://example.com",
          githubUrl: "https://github.com/example/repo",
          isFeatured: true,
          isPublished: true,
          displayOrder: 0,
        }),
      }),
    );
    expect(pubProj.status).toBe(201);

    const draftProj = await exports.default.fetch(
      new Request("https://example.com/api/admin/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify({
          slug: "secret-draft",
          title: "Secret Draft",
          description: "Should not appear publicly",
          technologies: [],
          thumbnailKey: null,
          videoUrl: "",
          liveUrl: "",
          githubUrl: "",
          isFeatured: false,
          isPublished: false,
          displayOrder: 99,
        }),
      }),
    );
    expect(draftProj.status).toBe(201);

    // Create and delete a temporary certificate
    const createTempCert = await exports.default.fetch(
      new Request("https://example.com/api/admin/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify({
          name: "Temporary Verification Cert",
          issuingOrg: "Test Org",
          issueDate: "2026",
          description: "Will be deleted",
          credentialUrl: "",
          fileKey: null,
          fileMime: null,
          isVisible: true,
          displayOrder: 99,
        }),
      }),
    );
    expect(createTempCert.status).toBe(201);
    const tempCert = (await createTempCert.json()) as { id: string };

    const delCert = await exports.default.fetch(
      new Request(`https://example.com/api/admin/certificates/${tempCert.id}`, {
        method: "DELETE",
        headers: { Cookie: cookie },
      }),
    );
    expect(delCert.status).toBe(200);

    // Check public payload
    const publicRes = await exports.default.fetch(new Request("https://example.com/api/portfolio"));
    const payload = (await publicRes.json()) as PublicPortfolioPayload;

    expect(payload.profile.fullName).toBe("Aria Sketch");
    expect(payload.projects.some((p) => p.slug === "live-sketch-app")).toBe(true);
    expect(payload.projects.some((p) => p.slug === "secret-draft")).toBe(false);
    expect(payload.certificates.some((c) => c.id === tempCert.id)).toBe(false);
  });

  it("validates upload magic bytes, stores in R2, and isolates private draft media", async () => {
    const cookie = await setupAndLoginAdmin();

    // Disguised HTML pretending to be PNG
    const fakeForm = new FormData();
    fakeForm.append(
      "file",
      new File(["<script>alert(1)</script>"], "evil.png", { type: "image/png" }),
    );
    fakeForm.append("category", "project");

    const badUpload = await exports.default.fetch(
      new Request("https://example.com/api/admin/media", {
        method: "POST",
        headers: { Cookie: cookie },
        body: fakeForm,
      }),
    );
    expect(badUpload.status).toBe(415);

    // Valid PNG magic bytes
    const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const realForm = new FormData();
    realForm.append("file", new File([pngBytes], "sketch.png", { type: "image/png" }));
    realForm.append("category", "project");

    const goodUpload = await exports.default.fetch(
      new Request("https://example.com/api/admin/media", {
        method: "POST",
        headers: { Cookie: cookie },
        body: realForm,
      }),
    );
    expect(goodUpload.status).toBe(201);
    const uploaded = (await goodUpload.json()) as { key: string; url: string };

    // Verify stored in R2
    const obj = await env.MEDIA_BUCKET.get(uploaded.key);
    expect(obj).not.toBeNull();

    // Attach to an unpublished project -> public visitors should receive 404
    await exports.default.fetch(
      new Request("https://example.com/api/admin/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify({
          slug: "hidden-media-project",
          title: "Hidden Project",
          description: "Private preview",
          technologies: [],
          thumbnailKey: uploaded.key,
          videoUrl: "",
          liveUrl: "",
          githubUrl: "",
          isFeatured: false,
          isPublished: false,
          displayOrder: 50,
        }),
      }),
    );

    const anonMedia = await exports.default.fetch(
      new Request(`https://example.com${uploaded.url}`),
    );
    expect(anonMedia.status).toBe(404);

    const adminMedia = await exports.default.fetch(
      new Request(`https://example.com${uploaded.url}`, { headers: { Cookie: cookie } }),
    );
    expect(adminMedia.status).toBe(200);
    expect(adminMedia.headers.get("X-Content-Type-Options")).toBe("nosniff");
  });

  it("persists public contact submissions to D1 for the Admin inbox", async () => {
    const cookie = await setupAndLoginAdmin();

    const submitRes = await exports.default.fetch(
      new Request("https://example.com/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Visitor Name",
          email: "visitor@example.com",
          message: "Hello from the storybook test!",
        }),
      }),
    );
    expect(submitRes.status).toBe(201);

    const inboxRes = await exports.default.fetch(
      new Request("https://example.com/api/admin/messages", { headers: { Cookie: cookie } }),
    );
    expect(inboxRes.status).toBe(200);
    const messages = (await inboxRes.json()) as Array<{ name: string; message: string }>;
    expect(messages[0]?.name).toBe("Visitor Name");
    expect(messages[0]?.message).toBe("Hello from the storybook test!");
  });

  it("auto-generates numbered project and certificate slots when assigned by admin", async () => {
    const cookie = await setupAndLoginAdmin();

    const beforeProjRes = await exports.default.fetch(
      new Request("https://example.com/api/admin/projects", {
        headers: { Cookie: cookie },
      }),
    );
    const beforeProjects = (await beforeProjRes.json()) as Array<{ isPublished: boolean }>;
    const beforePublishedProjects = beforeProjects.filter((p) => p.isPublished).length;
    const targetProjectTotal = beforeProjects.length + 2;

    const beforeCertRes = await exports.default.fetch(
      new Request("https://example.com/api/admin/certificates", {
        headers: { Cookie: cookie },
      }),
    );
    const beforeCerts = (await beforeCertRes.json()) as Array<{ isVisible: boolean }>;
    const beforeVisibleCerts = beforeCerts.filter((c) => c.isVisible).length;
    const targetCertTotal = beforeCerts.length + 2;

    // Assign target slot count higher than current total -> creates 2 new numbered slots
    const projSlotsRes = await exports.default.fetch(
      new Request("https://example.com/api/admin/projects/generate-slots", {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify({ mode: "target", count: targetProjectTotal }),
      }),
    );
    expect(projSlotsRes.status).toBe(201);
    const projData = (await projSlotsRes.json()) as {
      createdCount: number;
      totalCount: number;
      projects: Array<{ slug: string; title: string }>;
    };
    expect(projData.createdCount).toBe(2);
    expect(projData.totalCount).toBe(targetProjectTotal);
    expect(projData.projects.some((p) => p.title === "[PROJECT 01 — TITLE]")).toBe(true);
    expect(projData.projects.some((p) => p.title === "[PROJECT 02 — TITLE]")).toBe(true);

    // Append 1 additional project slot
    const appendProjRes = await exports.default.fetch(
      new Request("https://example.com/api/admin/projects/generate-slots", {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify({ mode: "append", count: 1 }),
      }),
    );
    expect(appendProjRes.status).toBe(201);
    const appendedProj = (await appendProjRes.json()) as {
      createdCount: number;
      totalCount: number;
      projects: Array<{ title: string }>;
    };
    expect(appendedProj.createdCount).toBe(1);
    expect(appendedProj.totalCount).toBe(targetProjectTotal + 1);
    expect(appendedProj.projects.some((p) => p.title === "[PROJECT 03 — TITLE]")).toBe(true);

    // Assign +2 certificate slots via settings
    const settingsRes = await exports.default.fetch(
      new Request("https://example.com/api/admin/settings", {
        method: "GET",
        headers: { Cookie: cookie },
      }),
    );
    const currentSettings = (await settingsRes.json()) as Record<string, unknown>;

    const saveSettingsRes = await exports.default.fetch(
      new Request("https://example.com/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify({
          ...currentSettings,
          assignedProjectSlots: targetProjectTotal + 1,
          assignedCertificateSlots: targetCertTotal,
        }),
      }),
    );
    expect(saveSettingsRes.status).toBe(200);

    // Verify public portfolio immediately reflects generated slots alongside populated entries
    const publicRes = await exports.default.fetch(new Request("https://example.com/api/portfolio"));
    const portfolio = (await publicRes.json()) as PublicPortfolioPayload;
    expect(portfolio.projects.length).toBe(beforePublishedProjects + 3);
    expect(portfolio.certificates.length).toBe(beforeVisibleCerts + 2);
    expect(portfolio.certificates.some((c) => c.name === "[CERTIFICATE 01 — NAME]")).toBe(true);
    expect(portfolio.certificates.some((c) => c.name === "[CERTIFICATE 02 — NAME]")).toBe(true);

    // Clearing empty placeholders removes only unedited placeholders while preserving populated entries
    const clearCerts = await exports.default.fetch(
      new Request("https://example.com/api/admin/certificates/placeholders", {
        method: "DELETE",
        headers: { Cookie: cookie },
      }),
    );
    expect(clearCerts.status).toBe(200);
    const clearedCerts = (await clearCerts.json()) as {
      removedCount: number;
      certificates: Array<{ id: string }>;
    };
    expect(clearedCerts.removedCount).toBe(2);
    expect(clearedCerts.certificates.length).toBe(beforeCerts.length);
    expect(clearedCerts.certificates.some((c) => c.id === "cert-nceambt-presentation")).toBe(true);

    const clearProjs = await exports.default.fetch(
      new Request("https://example.com/api/admin/projects/placeholders", {
        method: "DELETE",
        headers: { Cookie: cookie },
      }),
    );
    expect(clearProjs.status).toBe(200);
    const clearedProjs = (await clearProjs.json()) as {
      removedCount: number;
      projects: Array<{ slug: string }>;
    };
    expect(clearedProjs.removedCount).toBe(3);
    expect(clearedProjs.projects.some((p) => p.slug === "icu-emergency-response-dashboard")).toBe(true);
    expect(clearedProjs.projects.some((p) => p.slug === "live-sketch-app")).toBe(true);
  });
});
