import type {
  AchievementItem,
  AdminOverviewPayload,
  CertificateItem,
  ContactMessageItem,
  ExperienceItem,
  PortfolioSettings,
  ProfileData,
  ProjectItem,
  PublicPortfolioPayload,
  SkillItem,
  SocialLinkItem,
} from "@shared/types";

export interface LayerHealthStatus {
  ok: boolean;
  layers: {
    worker: string;
    d1: string;
    r2: string;
  };
  timestamp: string;
}

export type MediaUploadCategory =
  | "profile"
  | "project"
  | "certificate"
  | "skill"
  | "experience"
  | "achievement"
  | "resume"
  | "favicon";

export interface UploadedMediaResult {
  key: string;
  mimeType: string;
  sizeBytes: number;
  originalName: string;
  url: string;
}

const SYNC_CHANNEL_NAME = "storybook_portfolio_sync";
const syncListeners = new Set<() => void>();

let broadcastChannel: BroadcastChannel | null = null;
if (typeof window !== "undefined" && "BroadcastChannel" in window) {
  broadcastChannel = new BroadcastChannel(SYNC_CHANNEL_NAME);
  broadcastChannel.addEventListener("message", (event) => {
    if (event.data === "portfolio_updated") {
      for (const listener of syncListeners) {
        listener();
      }
    }
  });
}

export function subscribePortfolioSync(listener: () => void): () => void {
  syncListeners.add(listener);
  return () => {
    syncListeners.delete(listener);
  };
}

export function notifyPortfolioChanged(): void {
  for (const listener of syncListeners) {
    listener();
  }
  broadcastChannel?.postMessage("portfolio_updated");
}

async function parseError(res: Response, fallback: string): Promise<string> {
  try {
    const data = (await res.json()) as { error?: string; message?: string };
    return data.error || data.message || fallback;
  } catch {
    return fallback;
  }
}

async function requestJson<T>(
  input: string,
  init: RequestInit = {},
  fallbackError = "Request failed",
): Promise<T> {
  const res = await fetch(input, {
    credentials: "same-origin",
    ...init,
    headers: {
      Accept: "application/json",
      ...(init.body && !(init.body instanceof FormData)
        ? { "Content-Type": "application/json" }
        : {}),
      ...init.headers,
    },
  });
  if (!res.ok) {
    throw new Error(await parseError(res, fallbackError));
  }
  return (await res.json()) as T;
}

export const portfolioService = {
  getHealth(): Promise<LayerHealthStatus> {
    return requestJson<LayerHealthStatus>("/api/health", { cache: "no-store" }, "Health check failed");
  },

  getPortfolio(): Promise<PublicPortfolioPayload> {
    return requestJson<PublicPortfolioPayload>(
      "/api/portfolio",
      { cache: "no-store" },
      "Failed to load portfolio",
    );
  },

  getProjectBySlug(slug: string): Promise<ProjectItem> {
    return requestJson<ProjectItem>(
      `/api/projects/${encodeURIComponent(slug)}`,
      { cache: "no-store" },
      "Failed to load project",
    );
  },

  submitContact(payload: {
    name: string;
    email: string;
    message: string;
    websiteTrap?: string;
  }): Promise<{ ok: boolean; id: string }> {
    return requestJson<{ ok: boolean; id: string }>(
      "/api/contact",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
      "Could not send message",
    );
  },
};

export const adminService = {
  getAuthStatus(): Promise<{ initialized: boolean; authenticated: boolean }> {
    return requestJson("/api/admin/auth/status", { cache: "no-store" }, "Failed to check status");
  },

  getMe(): Promise<{ id: string; email: string }> {
    return requestJson("/api/admin/auth/me", { cache: "no-store" }, "Not authenticated");
  },

  setup(payload: {
    email: string;
    password: string;
    setupToken: string;
  }): Promise<{ ok: boolean; admin: { id: string; email: string } }> {
    return requestJson(
      "/api/admin/auth/setup",
      { method: "POST", body: JSON.stringify(payload) },
      "Setup failed",
    );
  },

  login(payload: {
    email: string;
    password: string;
  }): Promise<{ ok: boolean; admin: { id: string; email: string } }> {
    return requestJson(
      "/api/admin/auth/login",
      { method: "POST", body: JSON.stringify(payload) },
      "Sign in failed",
    );
  },

  logout(): Promise<{ ok: boolean }> {
    return requestJson("/api/admin/auth/logout", { method: "POST" }, "Logout failed");
  },

  getOverview(): Promise<AdminOverviewPayload> {
    return requestJson("/api/admin/overview", { cache: "no-store" }, "Failed to load overview");
  },

  getProfile(): Promise<{ profile: ProfileData; socialLinks: SocialLinkItem[] }> {
    return requestJson("/api/admin/profile", { cache: "no-store" }, "Failed to load profile");
  },

  async saveProfile(payload: Omit<ProfileData, "id" | "updatedAt">): Promise<ProfileData> {
    const res = await requestJson<ProfileData>(
      "/api/admin/profile",
      { method: "PUT", body: JSON.stringify(payload) },
      "Failed to save profile",
    );
    notifyPortfolioChanged();
    return res;
  },

  async saveSocialLinks(links: SocialLinkItem[]): Promise<SocialLinkItem[]> {
    const res = await requestJson<SocialLinkItem[]>(
      "/api/admin/social-links",
      { method: "PUT", body: JSON.stringify({ links }) },
      "Failed to save social links",
    );
    notifyPortfolioChanged();
    return res;
  },

  listProjects(): Promise<ProjectItem[]> {
    return requestJson("/api/admin/projects", { cache: "no-store" }, "Failed to load projects");
  },

  async saveProject(
    id: string | undefined,
    payload: {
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
    },
  ): Promise<ProjectItem> {
    const url = id ? `/api/admin/projects/${id}` : "/api/admin/projects";
    const res = await requestJson<ProjectItem>(
      url,
      { method: id ? "PUT" : "POST", body: JSON.stringify(payload) },
      "Failed to save project",
    );
    notifyPortfolioChanged();
    return res;
  },

  async deleteProject(id: string): Promise<void> {
    await requestJson(`/api/admin/projects/${id}`, { method: "DELETE" }, "Delete failed");
    notifyPortfolioChanged();
  },

  async reorderProjects(orderedIds: string[]): Promise<void> {
    await requestJson(
      "/api/admin/projects/reorder",
      { method: "POST", body: JSON.stringify({ orderedIds }) },
      "Reorder failed",
    );
    notifyPortfolioChanged();
  },

  async generateProjectSlots(
    mode: "target" | "append",
    count: number,
  ): Promise<{ createdCount: number; totalCount: number; projects: ProjectItem[] }> {
    const res = await requestJson<{
      createdCount: number;
      totalCount: number;
      projects: ProjectItem[];
    }>(
      "/api/admin/projects/generate-slots",
      { method: "POST", body: JSON.stringify({ mode, count }) },
      "Failed to generate project slots",
    );
    notifyPortfolioChanged();
    return res;
  },

  async clearEmptyProjectSlots(): Promise<{ removedCount: number; projects: ProjectItem[] }> {
    const res = await requestJson<{ removedCount: number; projects: ProjectItem[] }>(
      "/api/admin/projects/placeholders",
      { method: "DELETE" },
      "Failed to clear placeholder slots",
    );
    notifyPortfolioChanged();
    return res;
  },

  async attachProjectImage(
    projectId: string,
    payload: { r2Key: string; caption: string; displayOrder: number },
  ): Promise<void> {
    await requestJson(
      `/api/admin/projects/${projectId}/images`,
      { method: "POST", body: JSON.stringify(payload) },
      "Failed to attach screenshot",
    );
    notifyPortfolioChanged();
  },

  async deleteProjectImage(projectId: string, imageId: string): Promise<void> {
    await requestJson(
      `/api/admin/projects/${projectId}/images/${imageId}`,
      { method: "DELETE" },
      "Failed to remove screenshot",
    );
    notifyPortfolioChanged();
  },

  listCertificates(): Promise<CertificateItem[]> {
    return requestJson(
      "/api/admin/certificates",
      { cache: "no-store" },
      "Failed to load certificates",
    );
  },

  async saveCertificate(
    id: string | undefined,
    payload: Omit<CertificateItem, "id" | "createdAt" | "updatedAt">,
  ): Promise<CertificateItem> {
    const url = id ? `/api/admin/certificates/${id}` : "/api/admin/certificates";
    const res = await requestJson<CertificateItem>(
      url,
      { method: id ? "PUT" : "POST", body: JSON.stringify(payload) },
      "Failed to save certificate",
    );
    notifyPortfolioChanged();
    return res;
  },

  async deleteCertificate(id: string): Promise<void> {
    await requestJson(`/api/admin/certificates/${id}`, { method: "DELETE" }, "Delete failed");
    notifyPortfolioChanged();
  },

  async reorderCertificates(orderedIds: string[]): Promise<void> {
    await requestJson(
      "/api/admin/certificates/reorder",
      { method: "POST", body: JSON.stringify({ orderedIds }) },
      "Reorder failed",
    );
    notifyPortfolioChanged();
  },

  async generateCertificateSlots(
    mode: "target" | "append",
    count: number,
  ): Promise<{ createdCount: number; totalCount: number; certificates: CertificateItem[] }> {
    const res = await requestJson<{
      createdCount: number;
      totalCount: number;
      certificates: CertificateItem[];
    }>(
      "/api/admin/certificates/generate-slots",
      { method: "POST", body: JSON.stringify({ mode, count }) },
      "Failed to generate certificate slots",
    );
    notifyPortfolioChanged();
    return res;
  },

  async clearEmptyCertificateSlots(): Promise<{
    removedCount: number;
    certificates: CertificateItem[];
  }> {
    const res = await requestJson<{ removedCount: number; certificates: CertificateItem[] }>(
      "/api/admin/certificates/placeholders",
      { method: "DELETE" },
      "Failed to clear placeholder slots",
    );
    notifyPortfolioChanged();
    return res;
  },

  listSkills(): Promise<SkillItem[]> {
    return requestJson("/api/admin/skills", { cache: "no-store" }, "Failed to load skills");
  },

  async saveSkill(
    id: string | undefined,
    payload: Omit<SkillItem, "id" | "createdAt" | "updatedAt">,
  ): Promise<SkillItem> {
    const url = id ? `/api/admin/skills/${id}` : "/api/admin/skills";
    const res = await requestJson<SkillItem>(
      url,
      { method: id ? "PUT" : "POST", body: JSON.stringify(payload) },
      "Failed to save skill",
    );
    notifyPortfolioChanged();
    return res;
  },

  async deleteSkill(id: string): Promise<void> {
    await requestJson(`/api/admin/skills/${id}`, { method: "DELETE" }, "Delete failed");
    notifyPortfolioChanged();
  },

  async reorderSkills(orderedIds: string[]): Promise<void> {
    await requestJson(
      "/api/admin/skills/reorder",
      { method: "POST", body: JSON.stringify({ orderedIds }) },
      "Reorder failed",
    );
    notifyPortfolioChanged();
  },

  listExperiences(): Promise<ExperienceItem[]> {
    return requestJson(
      "/api/admin/experiences",
      { cache: "no-store" },
      "Failed to load experiences",
    );
  },

  async saveExperience(
    id: string | undefined,
    payload: Omit<ExperienceItem, "id" | "createdAt" | "updatedAt">,
  ): Promise<ExperienceItem> {
    const url = id ? `/api/admin/experiences/${id}` : "/api/admin/experiences";
    const res = await requestJson<ExperienceItem>(
      url,
      { method: id ? "PUT" : "POST", body: JSON.stringify(payload) },
      "Failed to save experience",
    );
    notifyPortfolioChanged();
    return res;
  },

  async deleteExperience(id: string): Promise<void> {
    await requestJson(`/api/admin/experiences/${id}`, { method: "DELETE" }, "Delete failed");
    notifyPortfolioChanged();
  },

  listAchievements(): Promise<AchievementItem[]> {
    return requestJson(
      "/api/admin/achievements",
      { cache: "no-store" },
      "Failed to load achievements",
    );
  },

  async saveAchievement(
    id: string | undefined,
    payload: Omit<AchievementItem, "id" | "createdAt" | "updatedAt">,
  ): Promise<AchievementItem> {
    const url = id ? `/api/admin/achievements/${id}` : "/api/admin/achievements";
    const res = await requestJson<AchievementItem>(
      url,
      { method: id ? "PUT" : "POST", body: JSON.stringify(payload) },
      "Failed to save achievement",
    );
    notifyPortfolioChanged();
    return res;
  },

  async deleteAchievement(id: string): Promise<void> {
    await requestJson(`/api/admin/achievements/${id}`, { method: "DELETE" }, "Delete failed");
    notifyPortfolioChanged();
  },

  listMessages(): Promise<ContactMessageItem[]> {
    return requestJson("/api/admin/messages", { cache: "no-store" }, "Failed to load messages");
  },

  setMessageRead(id: string, isRead: boolean): Promise<{ ok: boolean; isRead: boolean }> {
    return requestJson(
      `/api/admin/messages/${id}/read`,
      { method: "PATCH", body: JSON.stringify({ isRead }) },
      "Failed to update message",
    );
  },

  deleteMessage(id: string): Promise<{ ok: boolean }> {
    return requestJson(`/api/admin/messages/${id}`, { method: "DELETE" }, "Delete failed");
  },

  getSettings(): Promise<PortfolioSettings> {
    return requestJson("/api/admin/settings", { cache: "no-store" }, "Failed to load settings");
  },

  async saveSettings(payload: Omit<PortfolioSettings, "id" | "updatedAt">): Promise<PortfolioSettings> {
    const res = await requestJson<PortfolioSettings>(
      "/api/admin/settings",
      { method: "PUT", body: JSON.stringify(payload) },
      "Failed to save settings",
    );
    notifyPortfolioChanged();
    return res;
  },

  uploadMedia(
    file: File | Blob,
    category: MediaUploadCategory,
    fileName?: string,
  ): Promise<UploadedMediaResult> {
    const form = new FormData();
    if (file instanceof File) {
      form.append("file", file);
    } else {
      form.append("file", new File([file], fileName ?? "upload.png", { type: file.type || "image/png" }));
    }
    form.append("category", category);

    return requestJson<UploadedMediaResult>(
      "/api/admin/media",
      { method: "POST", body: form },
      "Failed to upload file",
    );
  },
};
