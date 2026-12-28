import type {
  AchievementItem,
  ActivityLogItem,
  CertificateItem,
  ContactMessageItem,
  ExperienceItem,
  ImageCropSettings,
  PortfolioSettings,
  ProfileData,
  ProjectImageItem,
  ProjectItem,
  PublicPortfolioPayload,
  SkillItem,
  SocialLinkItem,
  SocialPlatform,
  ThemePreset,
} from "@shared/types";
import { DEFAULT_PLACEHOLDER_PORTFOLIO } from "@shared/placeholders";

export type WorkerBindings = Env & {
  ADMIN_SETUP_TOKEN?: string;
  CONTACT_WEBHOOK_URL?: string;
};

function safeParseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function mapProfileRow(row: Record<string, unknown> | null): ProfileData {
  if (!row) return DEFAULT_PLACEHOLDER_PORTFOLIO.profile;
  return {
    id: Number(row.id ?? 1),
    fullName: String(row.full_name ?? "[NAME]"),
    professionalTitle: String(row.professional_title ?? "[PROFESSIONAL TITLE]"),
    shortIntro: String(row.short_intro ?? "[SHORT INTRODUCTION]"),
    aboutHeading: String(row.about_heading ?? "[ABOUT ME HEADING]"),
    aboutDescription: String(row.about_description ?? "[ABOUT ME DESCRIPTION]"),
    myJourney: String(row.my_journey ?? "[MY JOURNEY]"),
    myInterests: String(row.my_interests ?? "[MY INTERESTS]"),
    location: String(row.location ?? "[LOCATION]"),
    availabilityStatus: String(row.availability_status ?? "[AVAILABILITY STATUS]"),
    email: String(row.email ?? "[EMAIL ADDRESS]"),
    phone: String(row.phone ?? ""),
    profileImageKey: row.profile_image_key ? String(row.profile_image_key) : null,
    profileImageCrop: safeParseJson<ImageCropSettings>(
      row.profile_image_crop_json as string | undefined,
      { x: 50, y: 50, zoom: 1 },
    ),
    resumeFileKey: row.resume_file_key ? String(row.resume_file_key) : null,
    resumeFileName: row.resume_file_name ? String(row.resume_file_name) : null,
    heroCtaLabel: String(row.hero_cta_label ?? "Enter My World"),
    updatedAt: String(row.updated_at ?? ""),
  };
}

export function mapSocialLinkRow(row: Record<string, unknown>): SocialLinkItem {
  return {
    id: String(row.id),
    platform: String(row.platform) as SocialPlatform,
    label: String(row.label),
    url: String(row.url ?? ""),
    isVisible: Number(row.is_visible) === 1,
    displayOrder: Number(row.display_order ?? 0),
  };
}

export function mapProjectImageRow(row: Record<string, unknown>): ProjectImageItem {
  return {
    id: String(row.id),
    projectId: String(row.project_id),
    r2Key: String(row.r2_key),
    caption: String(row.caption ?? ""),
    displayOrder: Number(row.display_order ?? 0),
  };
}

export function mapProjectRow(
  row: Record<string, unknown>,
  images: ProjectImageItem[],
): ProjectItem {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    description: String(row.description ?? ""),
    technologies: safeParseJson<string[]>(row.technologies_json as string | undefined, []),
    thumbnailKey: row.thumbnail_key ? String(row.thumbnail_key) : null,
    videoUrl: String(row.video_url ?? ""),
    liveUrl: String(row.live_url ?? ""),
    githubUrl: String(row.github_url ?? ""),
    isFeatured: Number(row.is_featured) === 1,
    isPublished: Number(row.is_published) === 1,
    displayOrder: Number(row.display_order ?? 0),
    images,
    createdAt: String(row.created_at ?? ""),
    updatedAt: String(row.updated_at ?? ""),
  };
}

export function mapCertificateRow(row: Record<string, unknown>): CertificateItem {
  return {
    id: String(row.id),
    name: String(row.name),
    issuingOrg: String(row.issuing_org),
    issueDate: String(row.issue_date ?? ""),
    category: String(row.category ?? ""),
    description: String(row.description ?? ""),
    credentialUrl: String(row.credential_url ?? ""),
    fileKey: row.file_key ? String(row.file_key) : null,
    fileMime: row.file_mime ? String(row.file_mime) : null,
    isVisible: Number(row.is_visible) === 1,
    displayOrder: Number(row.display_order ?? 0),
    createdAt: String(row.created_at ?? ""),
    updatedAt: String(row.updated_at ?? ""),
  };
}

export function mapSkillRow(row: Record<string, unknown>): SkillItem {
  return {
    id: String(row.id),
    name: String(row.name),
    category: String(row.category ?? ""),
    proficiencyLabel: String(row.proficiency_label ?? ""),
    proficiencyLevel: Number(row.proficiency_level ?? 75),
    description: String(row.description ?? ""),
    iconType: row.icon_type === "upload" ? "upload" : "sketch",
    iconValue: String(row.icon_value ?? "sparkles"),
    isVisible: Number(row.is_visible) === 1,
    displayOrder: Number(row.display_order ?? 0),
    createdAt: String(row.created_at ?? ""),
    updatedAt: String(row.updated_at ?? ""),
  };
}

export function mapExperienceRow(row: Record<string, unknown>): ExperienceItem {
  return {
    id: String(row.id),
    title: String(row.title),
    organisation: String(row.organisation),
    startDate: String(row.start_date ?? ""),
    endDate: String(row.end_date ?? ""),
    description: String(row.description ?? ""),
    supportingImageKey: row.supporting_image_key ? String(row.supporting_image_key) : null,
    isVisible: Number(row.is_visible) === 1,
    displayOrder: Number(row.display_order ?? 0),
    createdAt: String(row.created_at ?? ""),
    updatedAt: String(row.updated_at ?? ""),
  };
}

export function mapAchievementRow(row: Record<string, unknown>): AchievementItem {
  return {
    id: String(row.id),
    title: String(row.title),
    description: String(row.description ?? ""),
    dateLabel: String(row.date_label ?? ""),
    supportingImageKey: row.supporting_image_key ? String(row.supporting_image_key) : null,
    isVisible: Number(row.is_visible) === 1,
    displayOrder: Number(row.display_order ?? 0),
    createdAt: String(row.created_at ?? ""),
    updatedAt: String(row.updated_at ?? ""),
  };
}

export function mapSettingsRow(row: Record<string, unknown> | null): PortfolioSettings {
  const d = DEFAULT_PLACEHOLDER_PORTFOLIO.settings;
  if (!row) return d;
  return {
    id: Number(row.id ?? 1),
    siteTitle: String(row.site_title ?? d.siteTitle),
    siteDescription: String(row.site_description ?? d.siteDescription),
    faviconKey: row.favicon_key ? String(row.favicon_key) : null,
    heroEyebrow: String(row.hero_eyebrow ?? d.heroEyebrow),
    navLabels: safeParseJson(row.nav_labels_json as string | undefined, d.navLabels),
    sectionVisibility: safeParseJson(
      row.section_visibility_json as string | undefined,
      d.sectionVisibility,
    ),
    contactHeading: String(row.contact_heading ?? d.contactHeading),
    contactMessage: String(row.contact_message ?? d.contactMessage),
    contactFormLabels: safeParseJson(
      row.contact_form_labels_json as string | undefined,
      d.contactFormLabels,
    ),
    footerText: String(row.footer_text ?? d.footerText),
    themePreset: (row.theme_preset as ThemePreset) ?? d.themePreset,
    assignedProjectSlots: Number(row.assigned_project_slots ?? d.assignedProjectSlots),
    assignedCertificateSlots: Number(
      row.assigned_certificate_slots ?? d.assignedCertificateSlots,
    ),
    updatedAt: String(row.updated_at ?? ""),
  };
}

export function mapContactMessageRow(row: Record<string, unknown>): ContactMessageItem {
  return {
    id: String(row.id),
    name: String(row.name),
    email: String(row.email),
    message: String(row.message),
    isRead: Number(row.is_read) === 1,
    createdAt: String(row.created_at ?? ""),
  };
}

export function mapActivityRow(row: Record<string, unknown>): ActivityLogItem {
  return {
    id: String(row.id),
    entityType: String(row.entity_type),
    entityId: String(row.entity_id),
    action: String(row.action),
    summary: String(row.summary),
    createdAt: String(row.created_at ?? ""),
  };
}

export async function logActivity(
  db: D1Database,
  entityType: string,
  entityId: string,
  action: string,
  summary: string,
): Promise<void> {
  await db
    .prepare(
      "INSERT INTO activity_logs (id, entity_type, entity_id, action, summary) VALUES (?, ?, ?, ?, ?)",
    )
    .bind(crypto.randomUUID(), entityType, entityId, action, summary)
    .run();
}

export async function fetchProjectsWithImages(
  db: D1Database,
  onlyPublished: boolean,
): Promise<ProjectItem[]> {
  const projectSql = onlyPublished
    ? "SELECT * FROM projects WHERE is_published = 1 ORDER BY display_order ASC, created_at ASC"
    : "SELECT * FROM projects ORDER BY display_order ASC, created_at ASC";
  const imageSql = onlyPublished
    ? "SELECT pi.* FROM project_images pi INNER JOIN projects p ON p.id = pi.project_id WHERE p.is_published = 1 ORDER BY pi.display_order ASC, pi.created_at ASC"
    : "SELECT * FROM project_images ORDER BY display_order ASC, created_at ASC";

  const [projectsRes, imagesRes] = await db.batch([
    db.prepare(projectSql),
    db.prepare(imageSql),
  ]);

  const imagesByProject = new Map<string, ProjectImageItem[]>();
  for (const row of imagesRes.results as Record<string, unknown>[]) {
    const mapped = mapProjectImageRow(row);
    const list = imagesByProject.get(mapped.projectId) ?? [];
    list.push(mapped);
    imagesByProject.set(mapped.projectId, list);
  }

  return (projectsRes.results as Record<string, unknown>[]).map((row) =>
    mapProjectRow(row, imagesByProject.get(String(row.id)) ?? []),
  );
}

export async function fetchPublicPortfolio(db: D1Database): Promise<PublicPortfolioPayload> {
  const [
    profileRes,
    socialRes,
    certsRes,
    skillsRes,
    expRes,
    achRes,
    settingsRes,
    projects,
  ] = await Promise.all([
    db.prepare("SELECT * FROM profile WHERE id = 1").first<Record<string, unknown>>(),
    db
      .prepare("SELECT * FROM social_links WHERE is_visible = 1 ORDER BY display_order ASC")
      .all<Record<string, unknown>>(),
    db
      .prepare("SELECT * FROM certificates WHERE is_visible = 1 ORDER BY display_order ASC, created_at ASC")
      .all<Record<string, unknown>>(),
    db
      .prepare("SELECT * FROM skills WHERE is_visible = 1 ORDER BY display_order ASC, created_at ASC")
      .all<Record<string, unknown>>(),
    db
      .prepare("SELECT * FROM experiences WHERE is_visible = 1 ORDER BY display_order ASC, created_at ASC")
      .all<Record<string, unknown>>(),
    db
      .prepare("SELECT * FROM achievements WHERE is_visible = 1 ORDER BY display_order ASC, created_at ASC")
      .all<Record<string, unknown>>(),
    db.prepare("SELECT * FROM portfolio_settings WHERE id = 1").first<Record<string, unknown>>(),
    fetchProjectsWithImages(db, true),
  ]);

  return {
    profile: mapProfileRow(profileRes),
    socialLinks: socialRes.results.map(mapSocialLinkRow),
    projects,
    certificates: certsRes.results.map(mapCertificateRow),
    skills: skillsRes.results.map(mapSkillRow),
    experiences: expRes.results.map(mapExperienceRow),
    achievements: achRes.results.map(mapAchievementRow),
    settings: mapSettingsRow(settingsRes),
  };
}

export async function syncMediaVisibility(db: D1Database): Promise<void> {
  // Default all media_assets to private, then mark keys referenced by public entities as public
  // using individual batch statements to avoid D1's compound SELECT UNION term limit.
  await db.batch([
    db.prepare("UPDATE media_assets SET is_public = 0"),
    db.prepare(
      "UPDATE media_assets SET is_public = 1 WHERE key IN (SELECT profile_image_key FROM profile WHERE id = 1 AND profile_image_key IS NOT NULL)",
    ),
    db.prepare(
      "UPDATE media_assets SET is_public = 1 WHERE key IN (SELECT resume_file_key FROM profile WHERE id = 1 AND resume_file_key IS NOT NULL)",
    ),
    db.prepare(
      "UPDATE media_assets SET is_public = 1 WHERE key IN (SELECT favicon_key FROM portfolio_settings WHERE id = 1 AND favicon_key IS NOT NULL)",
    ),
    db.prepare(
      "UPDATE media_assets SET is_public = 1 WHERE key IN (SELECT thumbnail_key FROM projects WHERE is_published = 1 AND thumbnail_key IS NOT NULL)",
    ),
    db.prepare(
      "UPDATE media_assets SET is_public = 1 WHERE key IN (SELECT pi.r2_key FROM project_images pi INNER JOIN projects p ON p.id = pi.project_id WHERE p.is_published = 1)",
    ),
    db.prepare(
      "UPDATE media_assets SET is_public = 1 WHERE key IN (SELECT file_key FROM certificates WHERE is_visible = 1 AND file_key IS NOT NULL)",
    ),
    db.prepare(
      "UPDATE media_assets SET is_public = 1 WHERE key IN (SELECT icon_value FROM skills WHERE is_visible = 1 AND icon_type = 'upload')",
    ),
    db.prepare(
      "UPDATE media_assets SET is_public = 1 WHERE key IN (SELECT supporting_image_key FROM experiences WHERE is_visible = 1 AND supporting_image_key IS NOT NULL)",
    ),
    db.prepare(
      "UPDATE media_assets SET is_public = 1 WHERE key IN (SELECT supporting_image_key FROM achievements WHERE is_visible = 1 AND supporting_image_key IS NOT NULL)",
    ),
  ]);
}

function collectAvailableSlotIndices(
  existingIdentifiers: string[],
  pattern: RegExp,
  needed: number,
): number[] {
  const taken = new Set<number>();
  for (const val of existingIdentifiers) {
    const match = pattern.exec(val);
    if (match?.[1]) {
      taken.add(Number.parseInt(match[1], 10));
    }
  }
  const indices: number[] = [];
  let candidate = 1;
  while (indices.length < needed) {
    if (!taken.has(candidate)) {
      indices.push(candidate);
      taken.add(candidate);
    }
    candidate++;
  }
  return indices;
}

export async function generateProjectSlots(
  db: D1Database,
  mode: "target" | "append",
  count: number,
): Promise<{ createdCount: number; totalCount: number }> {
  const existing = await db
    .prepare("SELECT id, slug, title, display_order FROM projects ORDER BY display_order ASC")
    .all<{ id: string; slug: string; title: string; display_order: number }>();

  const currentCount = existing.results.length;
  const toCreate = mode === "target" ? Math.max(0, count - currentCount) : count;

  if (toCreate > 0) {
    const indices = collectAvailableSlotIndices(
      existing.results.flatMap((r) => [r.slug, r.title]),
      /^(?:project-|\[PROJECT\s+)(\d+)/i,
      toCreate,
    );
    const maxOrder = existing.results.reduce((acc, r) => Math.max(acc, r.display_order), 0);
    const now = new Date().toISOString();

    const statements = indices.map((slotNum, idx) => {
      const padded = String(slotNum).padStart(2, "0");
      return db
        .prepare(
          `INSERT INTO projects (
            id, slug, title, description, technologies_json, thumbnail_key,
            video_url, live_url, github_url, is_featured, is_published,
            display_order, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, NULL, '', '', '', 0, 1, ?, ?, ?)`,
        )
        .bind(
          `project-${padded}-${crypto.randomUUID().slice(0, 6)}`,
          `project-${padded}`,
          `[PROJECT ${padded} — TITLE]`,
          `[PROJECT ${padded} — DESCRIPTION]`,
          JSON.stringify([`[PROJECT ${padded} — TECHNOLOGIES]`]),
          maxOrder + idx + 1,
          now,
          now,
        );
    });

    await db.batch(statements);
  }

  const nextTotal = currentCount + toCreate;
  await db
    .prepare("UPDATE portfolio_settings SET assigned_project_slots = ? WHERE id = 1")
    .bind(mode === "target" ? Math.max(count, nextTotal) : nextTotal)
    .run();

  return { createdCount: toCreate, totalCount: nextTotal };
}

export async function generateCertificateSlots(
  db: D1Database,
  mode: "target" | "append",
  count: number,
): Promise<{ createdCount: number; totalCount: number }> {
  const existing = await db
    .prepare("SELECT id, name, display_order FROM certificates ORDER BY display_order ASC")
    .all<{ id: string; name: string; display_order: number }>();

  const currentCount = existing.results.length;
  const toCreate = mode === "target" ? Math.max(0, count - currentCount) : count;

  if (toCreate > 0) {
    const indices = collectAvailableSlotIndices(
      existing.results.flatMap((r) => [r.id, r.name]),
      /^(?:cert-|\[CERTIFICATE\s+)(\d+)/i,
      toCreate,
    );
    const maxOrder = existing.results.reduce((acc, r) => Math.max(acc, r.display_order), 0);
    const now = new Date().toISOString();

    const statements = indices.map((slotNum, idx) => {
      const padded = String(slotNum).padStart(2, "0");
      return db
        .prepare(
          `INSERT INTO certificates (
            id, name, issuing_org, issue_date, description, credential_url,
            file_key, file_mime, is_visible, display_order, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, '', NULL, NULL, 1, ?, ?, ?)`,
        )
        .bind(
          `cert-${padded}-${crypto.randomUUID().slice(0, 6)}`,
          `[CERTIFICATE ${padded} — NAME]`,
          "[ISSUING ORGANISATION]",
          "[ISSUE DATE]",
          "[CERTIFICATE DESCRIPTION]",
          maxOrder + idx + 1,
          now,
          now,
        );
    });

    await db.batch(statements);
  }

  const nextTotal = currentCount + toCreate;
  await db
    .prepare("UPDATE portfolio_settings SET assigned_certificate_slots = ? WHERE id = 1")
    .bind(mode === "target" ? Math.max(count, nextTotal) : nextTotal)
    .run();

  return { createdCount: toCreate, totalCount: nextTotal };
}

export async function clearEmptyProjectPlaceholders(db: D1Database): Promise<number> {
  const res = await db
    .prepare(
      `DELETE FROM projects
       WHERE title LIKE '[PROJECT % — TITLE]'
         AND thumbnail_key IS NULL
         AND live_url = ''
         AND github_url = ''
         AND video_url = ''`,
    )
    .run();
  const remaining = await db.prepare("SELECT COUNT(*) AS cnt FROM projects").first<{ cnt: number }>();
  await db
    .prepare("UPDATE portfolio_settings SET assigned_project_slots = ? WHERE id = 1")
    .bind(Number(remaining?.cnt ?? 0))
    .run();
  return Number(res.meta.changes ?? 0);
}

export async function clearEmptyCertificatePlaceholders(db: D1Database): Promise<number> {
  const res = await db
    .prepare(
      `DELETE FROM certificates
       WHERE (name LIKE '[CERTIFICATE % — NAME]' OR name = '[CERTIFICATE NAME]')
         AND file_key IS NULL
         AND credential_url = ''`,
    )
    .run();
  const remaining = await db
    .prepare("SELECT COUNT(*) AS cnt FROM certificates")
    .first<{ cnt: number }>();
  await db
    .prepare("UPDATE portfolio_settings SET assigned_certificate_slots = ? WHERE id = 1")
    .bind(Number(remaining?.cnt ?? 0))
    .run();
  return Number(res.meta.changes ?? 0);
}
