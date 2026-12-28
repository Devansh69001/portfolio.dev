import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { isPlaceholderText } from "@shared/placeholders";
import {
  achievementInputSchema,
  certificateInputSchema,
  experienceInputSchema,
  generateSlotsSchema,
  profileUpdateSchema,
  projectImageAttachSchema,
  projectInputSchema,
  reorderSchema,
  settingsUpdateSchema,
  skillInputSchema,
  socialLinksUpdateSchema,
} from "@shared/schemas";
import { type AdminContextVariables, requireAdmin } from "../lib/auth.ts";
import {
  clearEmptyCertificatePlaceholders,
  clearEmptyProjectPlaceholders,
  fetchProjectsWithImages,
  generateCertificateSlots,
  generateProjectSlots,
  logActivity,
  mapAchievementRow,
  mapActivityRow,
  mapCertificateRow,
  mapContactMessageRow,
  mapExperienceRow,
  mapProfileRow,
  mapSettingsRow,
  mapSkillRow,
  mapSocialLinkRow,
  syncMediaVisibility,
  type WorkerBindings,
} from "../lib/db.ts";
import { extensionForMime, type MediaCategory, validateUploadFile } from "../lib/media.ts";

const VALID_MEDIA_CATEGORIES = new Set<MediaCategory>([
  "profile",
  "project",
  "certificate",
  "skill",
  "experience",
  "achievement",
  "resume",
  "favicon",
]);

export const adminCmsRoutes = new Hono<{
  Bindings: WorkerBindings;
  Variables: AdminContextVariables;
}>()
  .use("/api/admin/*", requireAdmin)
  .get("/api/admin/overview", async (c) => {
    const [
      projectCounts,
      certCount,
      skillCount,
      expCount,
      achCount,
      unreadCount,
      profileRow,
      logsRes,
    ] = await Promise.all([
      c.env.DB.prepare(
        "SELECT COUNT(*) AS total, SUM(CASE WHEN is_published = 1 THEN 1 ELSE 0 END) AS published FROM projects",
      ).first<{ total: number; published: number | null }>(),
      c.env.DB.prepare("SELECT COUNT(*) AS total FROM certificates").first<{ total: number }>(),
      c.env.DB.prepare("SELECT COUNT(*) AS total FROM skills").first<{ total: number }>(),
      c.env.DB.prepare("SELECT COUNT(*) AS total FROM experiences").first<{ total: number }>(),
      c.env.DB.prepare("SELECT COUNT(*) AS total FROM achievements").first<{ total: number }>(),
      c.env.DB.prepare("SELECT COUNT(*) AS total FROM contact_messages WHERE is_read = 0").first<{
        total: number;
      }>(),
      c.env.DB.prepare("SELECT * FROM profile WHERE id = 1").first<Record<string, unknown>>(),
      c.env.DB.prepare("SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 12").all<
        Record<string, unknown>
      >(),
    ]);

    const profile = mapProfileRow(profileRow);
    const completionChecks: Array<{ label: string; filled: boolean }> = [
      { label: "Full name", filled: !isPlaceholderText(profile.fullName) },
      { label: "Professional title", filled: !isPlaceholderText(profile.professionalTitle) },
      { label: "Short introduction", filled: !isPlaceholderText(profile.shortIntro) },
      { label: "Profile photo", filled: profile.profileImageKey !== null },
      { label: "About description", filled: !isPlaceholderText(profile.aboutDescription) },
      { label: "My journey", filled: !isPlaceholderText(profile.myJourney) },
      { label: "Email address", filled: !isPlaceholderText(profile.email) },
      { label: "Location", filled: !isPlaceholderText(profile.location) },
    ];
    const filledCount = completionChecks.filter((item) => item.filled).length;

    return c.json({
      counts: {
        projects: Number(projectCounts?.total ?? 0),
        publishedProjects: Number(projectCounts?.published ?? 0),
        certificates: Number(certCount?.total ?? 0),
        skills: Number(skillCount?.total ?? 0),
        experiences: Number(expCount?.total ?? 0),
        achievements: Number(achCount?.total ?? 0),
        unreadMessages: Number(unreadCount?.total ?? 0),
      },
      profileCompletion: {
        percentage: Math.round((filledCount / completionChecks.length) * 100),
        missingFields: completionChecks.filter((item) => !item.filled).map((item) => item.label),
      },
      recentUpdates: logsRes.results.map(mapActivityRow),
    });
  })
  .get("/api/admin/profile", async (c) => {
    const [profileRow, socialRes] = await Promise.all([
      c.env.DB.prepare("SELECT * FROM profile WHERE id = 1").first<Record<string, unknown>>(),
      c.env.DB.prepare("SELECT * FROM social_links ORDER BY display_order ASC").all<
        Record<string, unknown>
      >(),
    ]);
    return c.json({
      profile: mapProfileRow(profileRow),
      socialLinks: socialRes.results.map(mapSocialLinkRow),
    });
  })
  .put("/api/admin/profile", zValidator("json", profileUpdateSchema), async (c) => {
    const data = c.req.valid("json");
    const now = new Date().toISOString();
    await c.env.DB.prepare(
      `UPDATE profile SET
        full_name = ?,
        professional_title = ?,
        short_intro = ?,
        about_heading = ?,
        about_description = ?,
        my_journey = ?,
        my_interests = ?,
        location = ?,
        availability_status = ?,
        email = ?,
        phone = COALESCE(?, phone),
        profile_image_key = ?,
        profile_image_crop_json = ?,
        resume_file_key = ?,
        resume_file_name = ?,
        hero_cta_label = ?,
        updated_at = ?
      WHERE id = 1`,
    )
      .bind(
        data.fullName,
        data.professionalTitle,
        data.shortIntro,
        data.aboutHeading,
        data.aboutDescription,
        data.myJourney,
        data.myInterests,
        data.location,
        data.availabilityStatus,
        data.email,
        data.phone ?? null,
        data.profileImageKey,
        JSON.stringify(data.profileImageCrop),
        data.resumeFileKey,
        data.resumeFileName,
        data.heroCtaLabel,
        now,
      )
      .run();

    await syncMediaVisibility(c.env.DB);
    await logActivity(c.env.DB, "profile", "1", "updated", "Updated personal profile details");

    const updated = await c.env.DB.prepare("SELECT * FROM profile WHERE id = 1").first<
      Record<string, unknown>
    >();
    return c.json(mapProfileRow(updated));
  })
  .put("/api/admin/social-links", zValidator("json", socialLinksUpdateSchema), async (c) => {
    const { links } = c.req.valid("json");
    const now = new Date().toISOString();
    await c.env.DB.prepare("DELETE FROM social_links").run();

    if (links.length > 0) {
      const statements = links.map((link, index) =>
        c.env.DB.prepare(
          "INSERT INTO social_links (id, platform, label, url, is_visible, display_order, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
        ).bind(
          link.id,
          link.platform,
          link.label,
          link.url,
          link.isVisible ? 1 : 0,
          index + 1,
          now,
        ),
      );
      await c.env.DB.batch(statements);
    }

    await logActivity(c.env.DB, "social_links", "all", "updated", "Updated social links");
    const res = await c.env.DB.prepare("SELECT * FROM social_links ORDER BY display_order ASC").all<
      Record<string, unknown>
    >();
    return c.json(res.results.map(mapSocialLinkRow));
  })
  .get("/api/admin/projects", async (c) => {
    const projects = await fetchProjectsWithImages(c.env.DB, false);
    return c.json(projects);
  })
  .post("/api/admin/projects", zValidator("json", projectInputSchema), async (c) => {
    const input = c.req.valid("json");
    const existingSlug = await c.env.DB.prepare("SELECT id FROM projects WHERE slug = ?")
      .bind(input.slug)
      .first();
    if (existingSlug) {
      return c.json({ error: "A project with this slug already exists." }, 409);
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    await c.env.DB.prepare(
      `INSERT INTO projects (
        id, slug, title, description, technologies_json, thumbnail_key,
        video_url, live_url, github_url, is_featured, is_published,
        display_order, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        id,
        input.slug,
        input.title,
        input.description,
        JSON.stringify(input.technologies),
        input.thumbnailKey,
        input.videoUrl,
        input.liveUrl,
        input.githubUrl,
        input.isFeatured ? 1 : 0,
        input.isPublished ? 1 : 0,
        input.displayOrder,
        now,
        now,
      )
      .run();

    await syncMediaVisibility(c.env.DB);
    await logActivity(c.env.DB, "project", id, "created", `Created project "${input.title}"`);
    const projects = await fetchProjectsWithImages(c.env.DB, false);
    return c.json(projects.find((p) => p.id === id), 201);
  })
  .put("/api/admin/projects/:id", zValidator("json", projectInputSchema), async (c) => {
    const id = c.req.param("id");
    const input = c.req.valid("json");
    const existing = await c.env.DB.prepare("SELECT id FROM projects WHERE id = ?").bind(id).first();
    if (!existing) return c.json({ error: "Project not found" }, 404);

    const slugConflict = await c.env.DB.prepare(
      "SELECT id FROM projects WHERE slug = ? AND id != ?",
    )
      .bind(input.slug, id)
      .first();
    if (slugConflict) {
      return c.json({ error: "Another project already uses this slug." }, 409);
    }

    const now = new Date().toISOString();
    await c.env.DB.prepare(
      `UPDATE projects SET
        slug = ?, title = ?, description = ?, technologies_json = ?,
        thumbnail_key = ?, video_url = ?, live_url = ?, github_url = ?,
        is_featured = ?, is_published = ?, display_order = ?, updated_at = ?
      WHERE id = ?`,
    )
      .bind(
        input.slug,
        input.title,
        input.description,
        JSON.stringify(input.technologies),
        input.thumbnailKey,
        input.videoUrl,
        input.liveUrl,
        input.githubUrl,
        input.isFeatured ? 1 : 0,
        input.isPublished ? 1 : 0,
        input.displayOrder,
        now,
        id,
      )
      .run();

    await syncMediaVisibility(c.env.DB);
    await logActivity(c.env.DB, "project", id, "updated", `Updated project "${input.title}"`);
    const projects = await fetchProjectsWithImages(c.env.DB, false);
    return c.json(projects.find((p) => p.id === id));
  })
  .post("/api/admin/projects/reorder", zValidator("json", reorderSchema), async (c) => {
    const { orderedIds } = c.req.valid("json");
    await c.env.DB.batch(
      orderedIds.map((id, index) =>
        c.env.DB.prepare("UPDATE projects SET display_order = ? WHERE id = ?").bind(index + 1, id),
      ),
    );
    await logActivity(c.env.DB, "project", "order", "reordered", "Updated project display order");
    return c.json({ ok: true });
  })
  .post("/api/admin/projects/generate-slots", zValidator("json", generateSlotsSchema), async (c) => {
    const { mode, count } = c.req.valid("json");
    const result = await generateProjectSlots(c.env.DB, mode, count);
    if (result.createdCount > 0) {
      await logActivity(
        c.env.DB,
        "project",
        "slots",
        "generated",
        `Auto-generated ${result.createdCount} project placeholder slot(s)`,
      );
    }
    const projects = await fetchProjectsWithImages(c.env.DB, false);
    return c.json({ ...result, projects }, 201);
  })
  .delete("/api/admin/projects/placeholders", async (c) => {
    const removedCount = await clearEmptyProjectPlaceholders(c.env.DB);
    if (removedCount > 0) {
      await logActivity(
        c.env.DB,
        "project",
        "slots",
        "cleared",
        `Removed ${removedCount} unused project placeholder slot(s)`,
      );
    }
    const projects = await fetchProjectsWithImages(c.env.DB, false);
    return c.json({ removedCount, projects });
  })
  .delete("/api/admin/projects/:id", async (c) => {
    const id = c.req.param("id");
    const project = await c.env.DB.prepare("SELECT id, title FROM projects WHERE id = ?")
      .bind(id)
      .first<{ id: string; title: string }>();
    if (!project) return c.json({ error: "Project not found" }, 404);

    await c.env.DB.prepare("DELETE FROM projects WHERE id = ?").bind(id).run();
    await syncMediaVisibility(c.env.DB);
    await logActivity(c.env.DB, "project", id, "deleted", `Deleted project "${project.title}"`);
    return c.json({ ok: true });
  })
  .post(
    "/api/admin/projects/:id/images",
    zValidator("json", projectImageAttachSchema),
    async (c) => {
      const projectId = c.req.param("id");
      const input = c.req.valid("json");
      const exists = await c.env.DB.prepare("SELECT id FROM projects WHERE id = ?")
        .bind(projectId)
        .first();
      if (!exists) return c.json({ error: "Project not found" }, 404);

      const imageId = crypto.randomUUID();
      await c.env.DB.prepare(
        "INSERT INTO project_images (id, project_id, r2_key, caption, display_order) VALUES (?, ?, ?, ?, ?)",
      )
        .bind(imageId, projectId, input.r2Key, input.caption, input.displayOrder)
        .run();

      await syncMediaVisibility(c.env.DB);
      return c.json({ id: imageId, projectId, ...input }, 201);
    },
  )
  .delete("/api/admin/projects/:projectId/images/:imageId", async (c) => {
    const { projectId, imageId } = c.req.param();
    await c.env.DB.prepare("DELETE FROM project_images WHERE id = ? AND project_id = ?")
      .bind(imageId, projectId)
      .run();
    await syncMediaVisibility(c.env.DB);
    return c.json({ ok: true });
  })
  .get("/api/admin/certificates", async (c) => {
    const res = await c.env.DB.prepare(
      "SELECT * FROM certificates ORDER BY display_order ASC, created_at ASC",
    ).all<Record<string, unknown>>();
    return c.json(res.results.map(mapCertificateRow));
  })
  .post("/api/admin/certificates", zValidator("json", certificateInputSchema), async (c) => {
    const input = c.req.valid("json");
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    await c.env.DB.prepare(
      `INSERT INTO certificates (
        id, name, issuing_org, issue_date, category, description, credential_url,
        file_key, file_mime, is_visible, display_order, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        id,
        input.name,
        input.issuingOrg,
        input.issueDate,
        input.category ?? "",
        input.description,
        input.credentialUrl,
        input.fileKey,
        input.fileMime,
        input.isVisible ? 1 : 0,
        input.displayOrder,
        now,
        now,
      )
      .run();

    await syncMediaVisibility(c.env.DB);
    await logActivity(c.env.DB, "certificate", id, "created", `Added certificate "${input.name}"`);
    const row = await c.env.DB.prepare("SELECT * FROM certificates WHERE id = ?")
      .bind(id)
      .first<Record<string, unknown>>();
    return c.json(mapCertificateRow(row!), 201);
  })
  .put("/api/admin/certificates/:id", zValidator("json", certificateInputSchema), async (c) => {
    const id = c.req.param("id");
    const input = c.req.valid("json");
    const existing = await c.env.DB.prepare("SELECT id FROM certificates WHERE id = ?")
      .bind(id)
      .first();
    if (!existing) return c.json({ error: "Certificate not found" }, 404);

    const now = new Date().toISOString();
    await c.env.DB.prepare(
      `UPDATE certificates SET
        name = ?, issuing_org = ?, issue_date = ?, category = COALESCE(?, category),
        description = ?, credential_url = ?,
        file_key = ?, file_mime = ?, is_visible = ?, display_order = ?, updated_at = ?
      WHERE id = ?`,
    )
      .bind(
        input.name,
        input.issuingOrg,
        input.issueDate,
        input.category ?? null,
        input.description,
        input.credentialUrl,
        input.fileKey,
        input.fileMime,
        input.isVisible ? 1 : 0,
        input.displayOrder,
        now,
        id,
      )
      .run();

    await syncMediaVisibility(c.env.DB);
    await logActivity(c.env.DB, "certificate", id, "updated", `Updated certificate "${input.name}"`);
    const row = await c.env.DB.prepare("SELECT * FROM certificates WHERE id = ?")
      .bind(id)
      .first<Record<string, unknown>>();
    return c.json(mapCertificateRow(row!));
  })
  .post("/api/admin/certificates/reorder", zValidator("json", reorderSchema), async (c) => {
    const { orderedIds } = c.req.valid("json");
    await c.env.DB.batch(
      orderedIds.map((id, index) =>
        c.env.DB.prepare("UPDATE certificates SET display_order = ? WHERE id = ?").bind(
          index + 1,
          id,
        ),
      ),
    );
    return c.json({ ok: true });
  })
  .post(
    "/api/admin/certificates/generate-slots",
    zValidator("json", generateSlotsSchema),
    async (c) => {
      const { mode, count } = c.req.valid("json");
      const result = await generateCertificateSlots(c.env.DB, mode, count);
      if (result.createdCount > 0) {
        await logActivity(
          c.env.DB,
          "certificate",
          "slots",
          "generated",
          `Auto-generated ${result.createdCount} certificate placeholder slot(s)`,
        );
      }
      const res = await c.env.DB.prepare(
        "SELECT * FROM certificates ORDER BY display_order ASC, created_at ASC",
      ).all<Record<string, unknown>>();
      return c.json({ ...result, certificates: res.results.map(mapCertificateRow) }, 201);
    },
  )
  .delete("/api/admin/certificates/placeholders", async (c) => {
    const removedCount = await clearEmptyCertificatePlaceholders(c.env.DB);
    if (removedCount > 0) {
      await logActivity(
        c.env.DB,
        "certificate",
        "slots",
        "cleared",
        `Removed ${removedCount} unused certificate placeholder slot(s)`,
      );
    }
    const res = await c.env.DB.prepare(
      "SELECT * FROM certificates ORDER BY display_order ASC, created_at ASC",
    ).all<Record<string, unknown>>();
    return c.json({ removedCount, certificates: res.results.map(mapCertificateRow) });
  })
  .delete("/api/admin/certificates/:id", async (c) => {
    const id = c.req.param("id");
    const row = await c.env.DB.prepare("SELECT id, name FROM certificates WHERE id = ?")
      .bind(id)
      .first<{ id: string; name: string }>();
    if (!row) return c.json({ error: "Certificate not found" }, 404);

    await c.env.DB.prepare("DELETE FROM certificates WHERE id = ?").bind(id).run();
    await syncMediaVisibility(c.env.DB);
    await logActivity(c.env.DB, "certificate", id, "deleted", `Deleted certificate "${row.name}"`);
    return c.json({ ok: true });
  })
  .get("/api/admin/skills", async (c) => {
    const res = await c.env.DB.prepare(
      "SELECT * FROM skills ORDER BY display_order ASC, created_at ASC",
    ).all<Record<string, unknown>>();
    return c.json(res.results.map(mapSkillRow));
  })
  .post("/api/admin/skills", zValidator("json", skillInputSchema), async (c) => {
    const input = c.req.valid("json");
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    await c.env.DB.prepare(
      `INSERT INTO skills (
        id, name, category, proficiency_label, proficiency_level, description,
        icon_type, icon_value, is_visible, display_order, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        id,
        input.name,
        input.category,
        input.proficiencyLabel,
        input.proficiencyLevel,
        input.description,
        input.iconType,
        input.iconValue,
        input.isVisible ? 1 : 0,
        input.displayOrder,
        now,
        now,
      )
      .run();

    await syncMediaVisibility(c.env.DB);
    await logActivity(c.env.DB, "skill", id, "created", `Added skill "${input.name}"`);
    const row = await c.env.DB.prepare("SELECT * FROM skills WHERE id = ?")
      .bind(id)
      .first<Record<string, unknown>>();
    return c.json(mapSkillRow(row!), 201);
  })
  .put("/api/admin/skills/:id", zValidator("json", skillInputSchema), async (c) => {
    const id = c.req.param("id");
    const input = c.req.valid("json");
    const existing = await c.env.DB.prepare("SELECT id FROM skills WHERE id = ?").bind(id).first();
    if (!existing) return c.json({ error: "Skill not found" }, 404);

    const now = new Date().toISOString();
    await c.env.DB.prepare(
      `UPDATE skills SET
        name = ?, category = ?, proficiency_label = ?, proficiency_level = ?, description = ?,
        icon_type = ?, icon_value = ?, is_visible = ?, display_order = ?, updated_at = ?
      WHERE id = ?`,
    )
      .bind(
        input.name,
        input.category,
        input.proficiencyLabel,
        input.proficiencyLevel,
        input.description,
        input.iconType,
        input.iconValue,
        input.isVisible ? 1 : 0,
        input.displayOrder,
        now,
        id,
      )
      .run();

    await syncMediaVisibility(c.env.DB);
    await logActivity(c.env.DB, "skill", id, "updated", `Updated skill "${input.name}"`);
    const row = await c.env.DB.prepare("SELECT * FROM skills WHERE id = ?")
      .bind(id)
      .first<Record<string, unknown>>();
    return c.json(mapSkillRow(row!));
  })
  .delete("/api/admin/skills/:id", async (c) => {
    const id = c.req.param("id");
    const row = await c.env.DB.prepare("SELECT id, name FROM skills WHERE id = ?")
      .bind(id)
      .first<{ id: string; name: string }>();
    if (!row) return c.json({ error: "Skill not found" }, 404);

    await c.env.DB.prepare("DELETE FROM skills WHERE id = ?").bind(id).run();
    await syncMediaVisibility(c.env.DB);
    await logActivity(c.env.DB, "skill", id, "deleted", `Deleted skill "${row.name}"`);
    return c.json({ ok: true });
  })
  .post("/api/admin/skills/reorder", zValidator("json", reorderSchema), async (c) => {
    const { orderedIds } = c.req.valid("json");
    await c.env.DB.batch(
      orderedIds.map((id, index) =>
        c.env.DB.prepare("UPDATE skills SET display_order = ? WHERE id = ?").bind(index + 1, id),
      ),
    );
    return c.json({ ok: true });
  })
  .get("/api/admin/experiences", async (c) => {
    const res = await c.env.DB.prepare(
      "SELECT * FROM experiences ORDER BY display_order ASC, created_at ASC",
    ).all<Record<string, unknown>>();
    return c.json(res.results.map(mapExperienceRow));
  })
  .post("/api/admin/experiences", zValidator("json", experienceInputSchema), async (c) => {
    const input = c.req.valid("json");
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    await c.env.DB.prepare(
      `INSERT INTO experiences (
        id, title, organisation, start_date, end_date, description,
        supporting_image_key, is_visible, display_order, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        id,
        input.title,
        input.organisation,
        input.startDate,
        input.endDate,
        input.description,
        input.supportingImageKey,
        input.isVisible ? 1 : 0,
        input.displayOrder,
        now,
        now,
      )
      .run();

    await syncMediaVisibility(c.env.DB);
    await logActivity(c.env.DB, "experience", id, "created", `Added experience "${input.title}"`);
    const row = await c.env.DB.prepare("SELECT * FROM experiences WHERE id = ?")
      .bind(id)
      .first<Record<string, unknown>>();
    return c.json(mapExperienceRow(row!), 201);
  })
  .put("/api/admin/experiences/:id", zValidator("json", experienceInputSchema), async (c) => {
    const id = c.req.param("id");
    const input = c.req.valid("json");
    const existing = await c.env.DB.prepare("SELECT id FROM experiences WHERE id = ?")
      .bind(id)
      .first();
    if (!existing) return c.json({ error: "Experience entry not found" }, 404);

    const now = new Date().toISOString();
    await c.env.DB.prepare(
      `UPDATE experiences SET
        title = ?, organisation = ?, start_date = ?, end_date = ?, description = ?,
        supporting_image_key = ?, is_visible = ?, display_order = ?, updated_at = ?
      WHERE id = ?`,
    )
      .bind(
        input.title,
        input.organisation,
        input.startDate,
        input.endDate,
        input.description,
        input.supportingImageKey,
        input.isVisible ? 1 : 0,
        input.displayOrder,
        now,
        id,
      )
      .run();

    await syncMediaVisibility(c.env.DB);
    await logActivity(c.env.DB, "experience", id, "updated", `Updated experience "${input.title}"`);
    const row = await c.env.DB.prepare("SELECT * FROM experiences WHERE id = ?")
      .bind(id)
      .first<Record<string, unknown>>();
    return c.json(mapExperienceRow(row!));
  })
  .delete("/api/admin/experiences/:id", async (c) => {
    const id = c.req.param("id");
    const row = await c.env.DB.prepare("SELECT id, title FROM experiences WHERE id = ?")
      .bind(id)
      .first<{ id: string; title: string }>();
    if (!row) return c.json({ error: "Experience entry not found" }, 404);

    await c.env.DB.prepare("DELETE FROM experiences WHERE id = ?").bind(id).run();
    await syncMediaVisibility(c.env.DB);
    await logActivity(c.env.DB, "experience", id, "deleted", `Deleted experience "${row.title}"`);
    return c.json({ ok: true });
  })
  .get("/api/admin/achievements", async (c) => {
    const res = await c.env.DB.prepare(
      "SELECT * FROM achievements ORDER BY display_order ASC, created_at ASC",
    ).all<Record<string, unknown>>();
    return c.json(res.results.map(mapAchievementRow));
  })
  .post("/api/admin/achievements", zValidator("json", achievementInputSchema), async (c) => {
    const input = c.req.valid("json");
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    await c.env.DB.prepare(
      `INSERT INTO achievements (
        id, title, description, date_label, supporting_image_key,
        is_visible, display_order, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        id,
        input.title,
        input.description,
        input.dateLabel,
        input.supportingImageKey,
        input.isVisible ? 1 : 0,
        input.displayOrder,
        now,
        now,
      )
      .run();

    await syncMediaVisibility(c.env.DB);
    await logActivity(c.env.DB, "achievement", id, "created", `Added achievement "${input.title}"`);
    const row = await c.env.DB.prepare("SELECT * FROM achievements WHERE id = ?")
      .bind(id)
      .first<Record<string, unknown>>();
    return c.json(mapAchievementRow(row!), 201);
  })
  .put("/api/admin/achievements/:id", zValidator("json", achievementInputSchema), async (c) => {
    const id = c.req.param("id");
    const input = c.req.valid("json");
    const existing = await c.env.DB.prepare("SELECT id FROM achievements WHERE id = ?")
      .bind(id)
      .first();
    if (!existing) return c.json({ error: "Achievement entry not found" }, 404);

    const now = new Date().toISOString();
    await c.env.DB.prepare(
      `UPDATE achievements SET
        title = ?, description = ?, date_label = ?, supporting_image_key = ?,
        is_visible = ?, display_order = ?, updated_at = ?
      WHERE id = ?`,
    )
      .bind(
        input.title,
        input.description,
        input.dateLabel,
        input.supportingImageKey,
        input.isVisible ? 1 : 0,
        input.displayOrder,
        now,
        id,
      )
      .run();

    await syncMediaVisibility(c.env.DB);
    await logActivity(
      c.env.DB,
      "achievement",
      id,
      "updated",
      `Updated achievement "${input.title}"`,
    );
    const row = await c.env.DB.prepare("SELECT * FROM achievements WHERE id = ?")
      .bind(id)
      .first<Record<string, unknown>>();
    return c.json(mapAchievementRow(row!));
  })
  .delete("/api/admin/achievements/:id", async (c) => {
    const id = c.req.param("id");
    const row = await c.env.DB.prepare("SELECT id, title FROM achievements WHERE id = ?")
      .bind(id)
      .first<{ id: string; title: string }>();
    if (!row) return c.json({ error: "Achievement entry not found" }, 404);

    await c.env.DB.prepare("DELETE FROM achievements WHERE id = ?").bind(id).run();
    await syncMediaVisibility(c.env.DB);
    await logActivity(c.env.DB, "achievement", id, "deleted", `Deleted achievement "${row.title}"`);
    return c.json({ ok: true });
  })
  .get("/api/admin/settings", async (c) => {
    const row = await c.env.DB.prepare("SELECT * FROM portfolio_settings WHERE id = 1").first<
      Record<string, unknown>
    >();
    return c.json(mapSettingsRow(row));
  })
  .put("/api/admin/settings", zValidator("json", settingsUpdateSchema), async (c) => {
    const input = c.req.valid("json");
    const now = new Date().toISOString();
    await c.env.DB.prepare(
      `UPDATE portfolio_settings SET
        site_title = ?,
        site_description = ?,
        favicon_key = ?,
        hero_eyebrow = ?,
        nav_labels_json = ?,
        section_visibility_json = ?,
        contact_heading = ?,
        contact_message = ?,
        contact_form_labels_json = ?,
        footer_text = ?,
        theme_preset = ?,
        assigned_project_slots = COALESCE(?, assigned_project_slots),
        assigned_certificate_slots = COALESCE(?, assigned_certificate_slots),
        updated_at = ?
      WHERE id = 1`,
    )
      .bind(
        input.siteTitle,
        input.siteDescription,
        input.faviconKey,
        input.heroEyebrow,
        JSON.stringify(input.navLabels),
        JSON.stringify(input.sectionVisibility),
        input.contactHeading,
        input.contactMessage,
        JSON.stringify(input.contactFormLabels),
        input.footerText,
        input.themePreset,
        input.assignedProjectSlots ?? null,
        input.assignedCertificateSlots ?? null,
        now,
      )
      .run();

    if (typeof input.assignedProjectSlots === "number" && input.assignedProjectSlots > 0) {
      await generateProjectSlots(c.env.DB, "target", input.assignedProjectSlots);
    }
    if (typeof input.assignedCertificateSlots === "number" && input.assignedCertificateSlots > 0) {
      await generateCertificateSlots(c.env.DB, "target", input.assignedCertificateSlots);
    }

    await syncMediaVisibility(c.env.DB);
    await logActivity(c.env.DB, "settings", "1", "updated", "Updated website settings");
    const updated = await c.env.DB.prepare("SELECT * FROM portfolio_settings WHERE id = 1").first<
      Record<string, unknown>
    >();
    return c.json(mapSettingsRow(updated));
  })
  .get("/api/admin/messages", async (c) => {
    const res = await c.env.DB.prepare(
      "SELECT * FROM contact_messages ORDER BY created_at DESC",
    ).all<Record<string, unknown>>();
    return c.json(res.results.map(mapContactMessageRow));
  })
  .patch("/api/admin/messages/:id/read", async (c) => {
    const id = c.req.param("id");
    const body = (await c.req.json().catch(() => ({}))) as { isRead?: boolean };
    const isRead = body.isRead !== false ? 1 : 0;
    await c.env.DB.prepare("UPDATE contact_messages SET is_read = ? WHERE id = ?")
      .bind(isRead, id)
      .run();
    return c.json({ ok: true, isRead: isRead === 1 });
  })
  .delete("/api/admin/messages/:id", async (c) => {
    const id = c.req.param("id");
    await c.env.DB.prepare("DELETE FROM contact_messages WHERE id = ?").bind(id).run();
    return c.json({ ok: true });
  })
  .post("/api/admin/media", async (c) => {
    const bucket = c.env.MEDIA_BUCKET;
    if (!bucket) {
      return c.json({ error: "File uploads are off because file storage is not enabled." }, 503);
    }

    const formData = await c.req.formData().catch(() => null);
    if (!formData) {
      return c.json({ error: "Expected multipart/form-data payload." }, 400);
    }

    const fileEntry = formData.get("file");
    const categoryRaw = String(formData.get("category") ?? "project");
    if (!VALID_MEDIA_CATEGORIES.has(categoryRaw as MediaCategory)) {
      return c.json({ error: "Invalid media category." }, 400);
    }
    const category = categoryRaw as MediaCategory;

    if (!(fileEntry instanceof File)) {
      return c.json({ error: "Missing file field." }, 400);
    }

    // Reject oversized files before buffering into memory.
    if (fileEntry.size > 10 * 1024 * 1024) {
      return c.json({ error: "File exceeds maximum allowed size of 10 MB." }, 413);
    }

    const bytes = new Uint8Array(await fileEntry.arrayBuffer());
    const validation = validateUploadFile(bytes, category);
    if (!validation.ok) {
      return c.json({ error: validation.error }, validation.status);
    }

    const ext = extensionForMime(validation.mime);
    const key = `${category}/${crypto.randomUUID()}.${ext}`;

    await bucket.put(key, bytes, {
      httpMetadata: {
        contentType: validation.mime,
        cacheControl: "public, max-age=31536000, immutable",
      },
      customMetadata: {
        category,
        originalName: fileEntry.name.slice(0, 120),
      },
    });

    await c.env.DB.prepare(
      "INSERT INTO media_assets (key, original_name, mime_type, size_bytes, is_public) VALUES (?, ?, ?, ?, 1)",
    )
      .bind(key, fileEntry.name.slice(0, 200), validation.mime, bytes.byteLength)
      .run();

    return c.json(
      {
        key,
        mimeType: validation.mime,
        sizeBytes: bytes.byteLength,
        originalName: fileEntry.name.slice(0, 200),
        url: `/media/${encodeURIComponent(key)}`,
      },
      201,
    );
  })
  .delete("/api/admin/media/:key{.+}", async (c) => {
    const key = decodeURIComponent(c.req.param("key"));
    if (!key || key.includes("..")) {
      return c.json({ error: "Invalid key" }, 400);
    }
    await c.env.MEDIA_BUCKET?.delete(key);
    await c.env.DB.prepare("DELETE FROM media_assets WHERE key = ?").bind(key).run();
    return c.json({ ok: true });
  });
