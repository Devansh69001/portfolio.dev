export interface ImageCropSettings {
  x: number;
  y: number;
  zoom: number;
}

export interface ProfileData {
  id: number;
  fullName: string;
  professionalTitle: string;
  shortIntro: string;
  aboutHeading: string;
  aboutDescription: string;
  myJourney: string;
  myInterests: string;
  location: string;
  availabilityStatus: string;
  email: string;
  phone: string;
  profileImageKey: string | null;
  profileImageCrop: ImageCropSettings;
  resumeFileKey: string | null;
  resumeFileName: string | null;
  heroCtaLabel: string;
  updatedAt: string;
}

export type SocialPlatform =
  | "email"
  | "github"
  | "linkedin"
  | "instagram"
  | "website"
  | "other";

export interface SocialLinkItem {
  id: string;
  platform: SocialPlatform;
  label: string;
  url: string;
  isVisible: boolean;
  displayOrder: number;
}

export interface ProjectImageItem {
  id: string;
  projectId: string;
  r2Key: string;
  caption: string;
  displayOrder: number;
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  technologies: string[];
  thumbnailKey: string | null;
  videoUrl: string;
  liveUrl: string;
  githubUrl: string;
  isFeatured: boolean;
  isPublished: boolean;
  displayOrder: number;
  images: ProjectImageItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CertificateItem {
  id: string;
  name: string;
  issuingOrg: string;
  issueDate: string;
  category: string;
  description: string;
  credentialUrl: string;
  fileKey: string | null;
  fileMime: string | null;
  isVisible: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export type SketchIconName =
  | "nib"
  | "code"
  | "layers"
  | "compass"
  | "terminal"
  | "sparkles"
  | "cloud"
  | "cube"
  | "palette"
  | "database"
  | "globe"
  | "camera";

export interface SkillItem {
  id: string;
  name: string;
  category: string;
  proficiencyLabel: string;
  proficiencyLevel: number;
  description: string;
  iconType: "sketch" | "upload";
  iconValue: string;
  isVisible: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface ExperienceItem {
  id: string;
  title: string;
  organisation: string;
  startDate: string;
  endDate: string;
  description: string;
  supportingImageKey: string | null;
  isVisible: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  description: string;
  dateLabel: string;
  supportingImageKey: string | null;
  isVisible: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface NavLabels {
  home: string;
  about: string;
  skills: string;
  projects: string;
  experience: string;
  contact: string;
}

export interface SectionVisibility {
  hero: boolean;
  about: boolean;
  skills: boolean;
  projects: boolean;
  experience: boolean;
  certificates: boolean;
  achievements: boolean;
  contact: boolean;
}

export interface ContactFormLabels {
  name: string;
  email: string;
  message: string;
  submit: string;
}

export type ThemePreset = "warm-ivory" | "parchment-cream" | "soft-sepia";

export interface PortfolioSettings {
  id: number;
  siteTitle: string;
  siteDescription: string;
  faviconKey: string | null;
  heroEyebrow: string;
  navLabels: NavLabels;
  sectionVisibility: SectionVisibility;
  contactHeading: string;
  contactMessage: string;
  contactFormLabels: ContactFormLabels;
  footerText: string;
  themePreset: ThemePreset;
  assignedProjectSlots: number;
  assignedCertificateSlots: number;
  updatedAt: string;
}

export interface PublicPortfolioPayload {
  profile: ProfileData;
  socialLinks: SocialLinkItem[];
  projects: ProjectItem[];
  certificates: CertificateItem[];
  skills: SkillItem[];
  experiences: ExperienceItem[];
  achievements: AchievementItem[];
  settings: PortfolioSettings;
}

export interface ContactMessageItem {
  id: string;
  name: string;
  email: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface ActivityLogItem {
  id: string;
  entityType: string;
  entityId: string;
  action: string;
  summary: string;
  createdAt: string;
}

export interface AdminOverviewPayload {
  counts: {
    projects: number;
    publishedProjects: number;
    certificates: number;
    skills: number;
    experiences: number;
    achievements: number;
    unreadMessages: number;
  };
  profileCompletion: {
    percentage: number;
    missingFields: string[];
  };
  recentUpdates: ActivityLogItem[];
}
