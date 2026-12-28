import type { PublicPortfolioPayload } from "./types.ts";

/**
 * Central blank-placeholder data definition (Section 12).
 * Never stores invented personal information. Used as initial fallback
 * structure before D1 data resolves and mirrors the seeded D1 placeholders.
 */
export const DEFAULT_PLACEHOLDER_PORTFOLIO: PublicPortfolioPayload = {
  profile: {
    id: 1,
    fullName: "[NAME]",
    professionalTitle: "[PROFESSIONAL TITLE]",
    shortIntro: "[SHORT INTRODUCTION]",
    aboutHeading: "[ABOUT ME HEADING]",
    aboutDescription: "[ABOUT ME DESCRIPTION]",
    myJourney: "[MY JOURNEY]",
    myInterests: "[MY INTERESTS]",
    location: "[LOCATION]",
    availabilityStatus: "[AVAILABILITY STATUS]",
    email: "[EMAIL ADDRESS]",
    phone: "",
    profileImageKey: null,
    profileImageCrop: { x: 50, y: 50, zoom: 1 },
    resumeFileKey: null,
    resumeFileName: null,
    heroCtaLabel: "Enter My World",
    updatedAt: "",
  },
  socialLinks: [
    { id: "social-github", platform: "github", label: "[GITHUB URL]", url: "", isVisible: true, displayOrder: 1 },
    { id: "social-linkedin", platform: "linkedin", label: "[LINKEDIN URL]", url: "", isVisible: true, displayOrder: 2 },
    { id: "social-instagram", platform: "instagram", label: "[INSTAGRAM URL]", url: "", isVisible: true, displayOrder: 3 },
    { id: "social-website", platform: "website", label: "[PERSONAL WEBSITE URL]", url: "", isVisible: true, displayOrder: 4 },
    { id: "social-other", platform: "other", label: "[OTHER SOCIAL LINKS]", url: "", isVisible: true, displayOrder: 5 },
  ],
  skills: [
    { id: "skill-01", name: "[SKILL 01]", category: "[CATEGORY]", proficiencyLabel: "[PROFICIENCY]", proficiencyLevel: 80, description: "[SKILL 01 DESCRIPTION]", iconType: "sketch", iconValue: "nib", isVisible: true, displayOrder: 1, createdAt: "", updatedAt: "" },
    { id: "skill-02", name: "[SKILL 02]", category: "[CATEGORY]", proficiencyLabel: "[PROFICIENCY]", proficiencyLevel: 75, description: "[SKILL 02 DESCRIPTION]", iconType: "sketch", iconValue: "code", isVisible: true, displayOrder: 2, createdAt: "", updatedAt: "" },
    { id: "skill-03", name: "[SKILL 03]", category: "[CATEGORY]", proficiencyLabel: "[PROFICIENCY]", proficiencyLevel: 85, description: "[SKILL 03 DESCRIPTION]", iconType: "sketch", iconValue: "layers", isVisible: true, displayOrder: 3, createdAt: "", updatedAt: "" },
    { id: "skill-04", name: "[SKILL 04]", category: "[CATEGORY]", proficiencyLabel: "[PROFICIENCY]", proficiencyLevel: 70, description: "[SKILL 04 DESCRIPTION]", iconType: "sketch", iconValue: "compass", isVisible: true, displayOrder: 4, createdAt: "", updatedAt: "" },
    { id: "skill-05", name: "[SKILL 05]", category: "[CATEGORY]", proficiencyLabel: "[PROFICIENCY]", proficiencyLevel: 78, description: "[SKILL 05 DESCRIPTION]", iconType: "sketch", iconValue: "terminal", isVisible: true, displayOrder: 5, createdAt: "", updatedAt: "" },
    { id: "skill-06", name: "[SKILL 06]", category: "[CATEGORY]", proficiencyLabel: "[PROFICIENCY]", proficiencyLevel: 72, description: "[SKILL 06 DESCRIPTION]", iconType: "sketch", iconValue: "sparkles", isVisible: true, displayOrder: 6, createdAt: "", updatedAt: "" },
    { id: "skill-07", name: "[SKILL 07]", category: "[CATEGORY]", proficiencyLabel: "[PROFICIENCY]", proficiencyLevel: 68, description: "[SKILL 07 DESCRIPTION]", iconType: "sketch", iconValue: "cloud", isVisible: true, displayOrder: 7, createdAt: "", updatedAt: "" },
    { id: "skill-08", name: "[SKILL 08]", category: "[CATEGORY]", proficiencyLabel: "[PROFICIENCY]", proficiencyLevel: 74, description: "[SKILL 08 DESCRIPTION]", iconType: "sketch", iconValue: "cube", isVisible: true, displayOrder: 8, createdAt: "", updatedAt: "" },
  ],
  projects: [
    {
      id: "project-01",
      slug: "project-01",
      title: "[PROJECT 01 — TITLE]",
      description: "[PROJECT 01 — DESCRIPTION]",
      technologies: ["[PROJECT 01 — TECHNOLOGIES]"],
      thumbnailKey: null,
      videoUrl: "",
      liveUrl: "",
      githubUrl: "",
      isFeatured: true,
      isPublished: true,
      displayOrder: 1,
      images: [],
      createdAt: "",
      updatedAt: "",
    },
    {
      id: "project-02",
      slug: "project-02",
      title: "[PROJECT 02 — TITLE]",
      description: "[PROJECT 02 — DESCRIPTION]",
      technologies: ["[PROJECT 02 — TECHNOLOGIES]"],
      thumbnailKey: null,
      videoUrl: "",
      liveUrl: "",
      githubUrl: "",
      isFeatured: true,
      isPublished: true,
      displayOrder: 2,
      images: [],
      createdAt: "",
      updatedAt: "",
    },
    {
      id: "project-03",
      slug: "project-03",
      title: "[PROJECT 03 — TITLE]",
      description: "[PROJECT 03 — DESCRIPTION]",
      technologies: ["[PROJECT 03 — TECHNOLOGIES]"],
      thumbnailKey: null,
      videoUrl: "",
      liveUrl: "",
      githubUrl: "",
      isFeatured: false,
      isPublished: true,
      displayOrder: 3,
      images: [],
      createdAt: "",
      updatedAt: "",
    },
    {
      id: "project-04",
      slug: "project-04",
      title: "[PROJECT 04 — TITLE]",
      description: "[PROJECT 04 — DESCRIPTION]",
      technologies: ["[PROJECT 04 — TECHNOLOGIES]"],
      thumbnailKey: null,
      videoUrl: "",
      liveUrl: "",
      githubUrl: "",
      isFeatured: false,
      isPublished: true,
      displayOrder: 4,
      images: [],
      createdAt: "",
      updatedAt: "",
    },
  ],
  experiences: [
    {
      id: "exp-01",
      title: "[EXPERIENCE TITLE]",
      organisation: "[ORGANISATION]",
      startDate: "[START DATE]",
      endDate: "[END DATE]",
      description: "[DESCRIPTION]",
      supportingImageKey: null,
      isVisible: true,
      displayOrder: 1,
      createdAt: "",
      updatedAt: "",
    },
  ],
  achievements: [
    {
      id: "ach-01",
      title: "[ACHIEVEMENT TITLE]",
      description: "[ACHIEVEMENT DESCRIPTION]",
      dateLabel: "[DATE]",
      supportingImageKey: null,
      isVisible: true,
      displayOrder: 1,
      createdAt: "",
      updatedAt: "",
    },
  ],
  certificates: [
    {
      id: "cert-01",
      name: "[CERTIFICATE NAME]",
      issuingOrg: "[ISSUING ORGANISATION]",
      issueDate: "[ISSUE DATE]",
      category: "",
      description: "[CERTIFICATE DESCRIPTION]",
      credentialUrl: "",
      fileKey: null,
      fileMime: null,
      isVisible: true,
      displayOrder: 1,
      createdAt: "",
      updatedAt: "",
    },
  ],
  settings: {
    id: 1,
    siteTitle: "[NAME] — Storybook Portfolio",
    siteDescription: "[SHORT INTRODUCTION]",
    faviconKey: null,
    heroEyebrow: "Sketchbook Volume 01",
    navLabels: {
      home: "[HOME]",
      about: "[ABOUT]",
      skills: "[SKILLS]",
      projects: "[PROJECTS]",
      experience: "[EXPERIENCE]",
      contact: "[CONTACT]",
    },
    sectionVisibility: {
      hero: true,
      about: true,
      skills: true,
      projects: true,
      experience: true,
      certificates: true,
      achievements: true,
      contact: true,
    },
    contactHeading: "[CONTACT HEADING]",
    contactMessage: "[SHORT CONTACT MESSAGE]",
    contactFormLabels: {
      name: "[NAME]",
      email: "[EMAIL]",
      message: "[MESSAGE]",
      submit: "[SUBMIT BUTTON]",
    },
    footerText: "[FOOTER TEXT]",
    themePreset: "warm-ivory",
    assignedProjectSlots: 4,
    assignedCertificateSlots: 2,
    updatedAt: "",
  },
};

export function isPlaceholderText(value: string | null | undefined): boolean {
  if (!value) return true;
  const trimmed = value.trim();
  return trimmed.length === 0 || (trimmed.startsWith("[") && trimmed.endsWith("]"));
}

/**
 * Files committed under `public/portfolio/` and served by Workers Static Assets.
 * They ship with every clone and deployment, unlike R2 uploads, which exist only
 * in the bucket they were uploaded to.
 */
const STATIC_ASSET_PREFIX = "/portfolio/";

export function isStaticAssetKey(key: string | null | undefined): key is string {
  return Boolean(key?.startsWith(STATIC_ASSET_PREFIX)) && !key!.includes("..");
}

/** Resolves a stored media key: committed static assets as is, anything else from R2. */
export function mediaUrl(key: string | null | undefined): string | null {
  if (!key) return null;
  if (isStaticAssetKey(key)) return key;
  return `/media/${encodeURIComponent(key)}`;
}

/** Small preview for grids. Static assets ship a `-thumb` copy; R2 uploads have only the original. */
export function thumbUrl(key: string | null | undefined): string | null {
  if (isStaticAssetKey(key)) return key.replace(/\.webp$/, "-thumb.webp");
  return mediaUrl(key);
}
