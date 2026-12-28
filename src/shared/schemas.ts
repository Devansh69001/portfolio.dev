import { z } from "zod";

const optionalUrlSchema = z
  .string()
  .trim()
  .max(2048)
  .refine(
    (val) =>
      val === "" ||
      val.startsWith("https://") ||
      val.startsWith("http://") ||
      val.startsWith("mailto:"),
    { message: "Must be empty or a valid http(s) or mailto URL" },
  );

export const imageCropSchema = z.object({
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
  zoom: z.number().min(1).max(4),
});

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(1).max(160),
  professionalTitle: z.string().trim().min(1).max(200),
  shortIntro: z.string().trim().min(1).max(1000),
  aboutHeading: z.string().trim().min(1).max(200),
  aboutDescription: z.string().trim().min(1).max(5000),
  myJourney: z.string().trim().max(5000),
  myInterests: z.string().trim().max(3000),
  location: z.string().trim().max(200),
  availabilityStatus: z.string().trim().max(200),
  email: z.string().trim().max(320),
  phone: z
    .string()
    .trim()
    .max(40)
    .regex(/^(\+?[0-9][0-9 ()-]*)?$/, "Use digits, spaces and an optional leading +")
    .optional(),
  profileImageKey: z.string().trim().max(512).nullable(),
  profileImageCrop: imageCropSchema,
  resumeFileKey: z.string().trim().max(512).nullable(),
  resumeFileName: z.string().trim().max(255).nullable(),
  heroCtaLabel: z.string().trim().min(1).max(80),
});

export const socialLinkItemSchema = z.object({
  id: z.string().trim().min(1).max(80),
  platform: z.enum(["email", "github", "linkedin", "instagram", "website", "other"]),
  label: z.string().trim().min(1).max(120),
  url: optionalUrlSchema,
  isVisible: z.boolean(),
  displayOrder: z.number().int().min(0).max(1000),
});

export const socialLinksUpdateSchema = z.object({
  links: z.array(socialLinkItemSchema).max(25),
});

export const projectInputSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only"),
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().min(1).max(5000),
  technologies: z.array(z.string().trim().min(1).max(60)).max(30),
  thumbnailKey: z.string().trim().max(512).nullable(),
  videoUrl: optionalUrlSchema,
  liveUrl: optionalUrlSchema,
  githubUrl: optionalUrlSchema,
  isFeatured: z.boolean(),
  isPublished: z.boolean(),
  displayOrder: z.number().int().min(0).max(1000),
});

export const projectImageAttachSchema = z.object({
  r2Key: z.string().trim().min(1).max(512),
  caption: z.string().trim().max(300).default(""),
  displayOrder: z.number().int().min(0).max(1000).default(0),
});

export const certificateInputSchema = z.object({
  name: z.string().trim().min(1).max(200),
  issuingOrg: z.string().trim().min(1).max(200),
  issueDate: z.string().trim().max(100),
  category: z.string().trim().max(60).optional(),
  description: z.string().trim().max(2000),
  credentialUrl: optionalUrlSchema,
  fileKey: z.string().trim().max(512).nullable(),
  fileMime: z.string().trim().max(120).nullable(),
  isVisible: z.boolean(),
  displayOrder: z.number().int().min(0).max(1000),
});

export const skillInputSchema = z.object({
  name: z.string().trim().min(1).max(120),
  category: z.string().trim().max(120),
  proficiencyLabel: z.string().trim().max(120),
  proficiencyLevel: z.number().int().min(0).max(100),
  description: z.string().trim().max(1000),
  iconType: z.enum(["sketch", "upload"]),
  iconValue: z.string().trim().min(1).max(512),
  isVisible: z.boolean(),
  displayOrder: z.number().int().min(0).max(1000),
});

export const experienceInputSchema = z.object({
  title: z.string().trim().min(1).max(200),
  organisation: z.string().trim().min(1).max(200),
  startDate: z.string().trim().max(100),
  endDate: z.string().trim().max(100),
  description: z.string().trim().max(4000),
  supportingImageKey: z.string().trim().max(512).nullable(),
  isVisible: z.boolean(),
  displayOrder: z.number().int().min(0).max(1000),
});

export const achievementInputSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(4000),
  dateLabel: z.string().trim().max(100),
  supportingImageKey: z.string().trim().max(512).nullable(),
  isVisible: z.boolean(),
  displayOrder: z.number().int().min(0).max(1000),
});

export const settingsUpdateSchema = z.object({
  siteTitle: z.string().trim().min(1).max(160),
  siteDescription: z.string().trim().min(1).max(500),
  faviconKey: z.string().trim().max(512).nullable(),
  heroEyebrow: z.string().trim().min(1).max(120),
  navLabels: z.object({
    home: z.string().trim().min(1).max(40),
    about: z.string().trim().min(1).max(40),
    skills: z.string().trim().min(1).max(40),
    projects: z.string().trim().min(1).max(40),
    experience: z.string().trim().min(1).max(40),
    contact: z.string().trim().min(1).max(40),
  }),
  sectionVisibility: z.object({
    hero: z.boolean(),
    about: z.boolean(),
    skills: z.boolean(),
    projects: z.boolean(),
    experience: z.boolean(),
    certificates: z.boolean(),
    achievements: z.boolean(),
    contact: z.boolean(),
  }),
  contactHeading: z.string().trim().min(1).max(200),
  contactMessage: z.string().trim().min(1).max(1500),
  contactFormLabels: z.object({
    name: z.string().trim().min(1).max(60),
    email: z.string().trim().min(1).max(60),
    message: z.string().trim().min(1).max(60),
    submit: z.string().trim().min(1).max(60),
  }),
  footerText: z.string().trim().max(300),
  themePreset: z.enum(["warm-ivory", "parchment-cream", "soft-sepia"]),
  assignedProjectSlots: z.number().int().min(0).max(50).optional(),
  assignedCertificateSlots: z.number().int().min(0).max(50).optional(),
});

export const generateSlotsSchema = z.object({
  mode: z.enum(["target", "append"]),
  count: z.number().int().min(1).max(30),
});

export const reorderSchema = z.object({
  orderedIds: z.array(z.string().trim().min(1)).min(1).max(200),
});

export const contactSubmitSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name").max(160),
  email: z.string().trim().email("Please enter a valid email address").max(320),
  message: z.string().trim().min(2, "Please write a message").max(5000),
  // Honeypot: accepted here so the route can discard the message without telling the bot why.
  websiteTrap: z.string().max(2048).optional(),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email().max(320),
  password: z.string().min(8).max(256),
});

export const adminSetupSchema = z.object({
  email: z.string().trim().email().max(320),
  password: z.string().min(10, "Password must be at least 10 characters").max(256),
  setupToken: z.string().trim().min(1).max(256),
});
