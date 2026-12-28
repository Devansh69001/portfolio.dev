import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { mediaUrl } from "@shared/placeholders";
import type { ProjectItem } from "@shared/types";
import { ConfirmDialog, useToast } from "../../components/admin/AdminUi.tsx";
import { SlotGeneratorBar } from "../../components/admin/SlotGeneratorBar.tsx";
import { adminService } from "../../lib/appLayer.ts";

interface ProjectDraft {
  id?: string;
  slug: string;
  title: string;
  description: string;
  technologiesText: string;
  thumbnailKey: string | null;
  videoUrl: string;
  liveUrl: string;
  githubUrl: string;
  isFeatured: boolean;
  isPublished: boolean;
  displayOrder: number;
}

function toSlug(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || `project-${Date.now()}`
  );
}

export function ProjectsManagerPage() {
  const { notify } = useToast();
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [assignedSlots, setAssignedSlots] = useState(4);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<ProjectDraft | null>(null);
  const [activeImagesProject, setActiveImagesProject] = useState<ProjectItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProjectItem | null>(null);
  const [saving, setSaving] = useState(false);

  const loadProjects = useCallback(async () => {
    try {
      const [list, settings] = await Promise.all([
        adminService.listProjects(),
        adminService.getSettings(),
      ]);
      setProjects(list);
      setAssignedSlots(settings.assignedProjectSlots);
      setActiveImagesProject((prev) =>
        prev ? list.find((item) => item.id === prev.id) ?? null : null,
      );
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Failed to load projects");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  const openCreate = () => {
    const num = String(projects.length + 1).padStart(2, "0");
    setEditing({
      slug: `project-${num}-${Date.now().toString().slice(-4)}`,
      title: "",
      description: "",
      technologiesText: "",
      thumbnailKey: null,
      videoUrl: "",
      liveUrl: "",
      githubUrl: "",
      isFeatured: false,
      isPublished: true,
      displayOrder: projects.length + 1,
    });
  };

  const openEdit = (p: ProjectItem) => {
    setEditing({
      id: p.id,
      slug: p.slug,
      title: p.title,
      description: p.description,
      technologiesText: p.technologies.join(", "),
      thumbnailKey: p.thumbnailKey,
      videoUrl: p.videoUrl,
      liveUrl: p.liveUrl,
      githubUrl: p.githubUrl,
      isFeatured: p.isFeatured,
      isPublished: p.isPublished,
      displayOrder: p.displayOrder,
    });
  };

  const handleUploadThumbnail = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    try {
      const uploaded = await adminService.uploadMedia(file, "project");
      setEditing({ ...editing, thumbnailKey: uploaded.key });
      notify("success", "Thumbnail uploaded.");
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Thumbnail upload failed");
    } finally {
      e.target.value = "";
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const technologies = editing.technologiesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        slug: toSlug(editing.slug || editing.title),
        title: editing.title,
        description: editing.description,
        technologies,
        thumbnailKey: editing.thumbnailKey,
        videoUrl: editing.videoUrl,
        liveUrl: editing.liveUrl,
        githubUrl: editing.githubUrl,
        isFeatured: editing.isFeatured,
        isPublished: editing.isPublished,
        displayOrder: editing.displayOrder,
      };

      await adminService.saveProject(editing.id, payload);
      notify("success", editing.id ? "Project updated!" : "Project created!");
      setEditing(null);
      await loadProjects();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Failed to save project");
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (p: ProjectItem) => {
    try {
      await adminService.saveProject(p.id, {
        slug: p.slug,
        title: p.title,
        description: p.description,
        technologies: p.technologies,
        thumbnailKey: p.thumbnailKey,
        videoUrl: p.videoUrl,
        liveUrl: p.liveUrl,
        githubUrl: p.githubUrl,
        isFeatured: p.isFeatured,
        isPublished: !p.isPublished,
        displayOrder: p.displayOrder,
      });
      notify("success", p.isPublished ? "Project unpublished." : "Project published!");
      await loadProjects();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Update failed");
    }
  };

  const moveOrder = async (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= projects.length) return;
    const reordered = [...projects];
    const [moved] = reordered.splice(index, 1);
    if (!moved) return;
    reordered.splice(target, 0, moved);
    setProjects(reordered);

    await adminService.reorderProjects(reordered.map((item) => item.id));
    notify("success", "Project order updated.");
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await adminService.deleteProject(deleteTarget.id);
      notify("success", "Project deleted.");
      setDeleteTarget(null);
      await loadProjects();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Delete failed");
    } finally {
      setSaving(false);
    }
  };

  const handleAttachScreenshots = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length || !activeImagesProject) return;
    try {
      for (let i = 0; i < files.length; i++) {
        const uploaded = await adminService.uploadMedia(files[i]!, "project");
        await adminService.attachProjectImage(activeImagesProject.id, {
          r2Key: uploaded.key,
          caption: files[i]!.name.replace(/\.[^.]+$/, ""),
          displayOrder: activeImagesProject.images.length + i + 1,
        });
      }
      notify("success", `Uploaded ${files.length} screenshot(s)!`);
      await loadProjects();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Screenshot upload failed");
    } finally {
      e.target.value = "";
    }
  };

  const handleDeleteScreenshot = async (projectId: string, imageId: string) => {
    await adminService.deleteProjectImage(projectId, imageId);
    notify("success", "Screenshot removed.");
    await loadProjects();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono-tag text-xs uppercase tracking-widest text-[#525760]">
            Gallery & TV Showcase CMS
          </p>
          <h2 className="mt-1 font-hand text-5xl font-bold text-[#1C1D20]">Projects</h2>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border-2 border-[#1C1D20] bg-[#1C1D20] px-4 py-2.5 text-sm font-medium text-[#F2F4F1] shadow-[3px_4px_0_#FFC928]"
        >
          <Plus className="h-4 w-4" />
          Add Project
        </button>
      </div>

      <SlotGeneratorBar
        entityLabel="Project"
        currentCount={projects.length}
        assignedTarget={assignedSlots}
        onGenerate={async (mode, count) => {
          try {
            const res = await adminService.generateProjectSlots(mode, count);
            setProjects(res.projects);
            setAssignedSlots(res.totalCount);
            notify(
              "success",
              res.createdCount > 0
                ? `Auto-generated ${res.createdCount} project slot(s)!`
                : "Project slots already match or exceed target.",
            );
          } catch (err) {
            notify("error", err instanceof Error ? err.message : "Slot generation failed");
          }
        }}
        onClearPlaceholders={async () => {
          try {
            const res = await adminService.clearEmptyProjectSlots();
            setProjects(res.projects);
            setAssignedSlots(res.projects.length);
            notify("success", `Cleared ${res.removedCount} unused placeholder slot(s).`);
          } catch (err) {
            notify("error", err instanceof Error ? err.message : "Failed to clear placeholders");
          }
        }}
      />

      {loading ? (
        <p className="font-hand text-2xl text-[#525760]">Loading projects...</p>
      ) : (
        <div className="space-y-4">
          {projects.map((p, idx) => {
            const thumb = mediaUrl(p.thumbnailKey);
            return (
              <div
                key={p.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border-2 border-[#1C1D20] bg-[#F2F4F1] p-4 shadow-[4px_5px_0_#D1D5CE] sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-4">
                  <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-[#1C1D20] bg-[#E6E9E4]">
                    {thumb ? (
                      <img src={thumb} alt={p.title} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center font-mono-tag text-[10px] text-[#525760]">
                        NO COVER
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-hand text-2xl font-bold text-[#1C1D20]">{p.title}</h3>
                      {p.isFeatured && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FFC928] px-2 py-0.5 font-mono-tag text-[10px]">
                          <Star className="h-3 w-3" /> Featured
                        </span>
                      )}
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono-tag text-[10px] ${
                          p.isPublished
                            ? "bg-[#1C1D20] text-[#F2F4F1]"
                            : "border border-dashed border-[#525760] text-[#525760]"
                        }`}
                      >
                        {p.isPublished ? "Published" : "Draft"}
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-1 text-xs text-[#525760]">{p.description}</p>
                    <p className="mt-1 font-mono-tag text-[11px] text-[#525760]">
                      {p.images.length} extra screenshot(s) • /{p.slug}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => moveOrder(idx, -1)}
                    disabled={idx === 0}
                    title="Move up"
                    className="cursor-pointer rounded-lg border border-[#1C1D20] bg-[#E6E9E4] p-2 disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveOrder(idx, 1)}
                    disabled={idx === projects.length - 1}
                    title="Move down"
                    className="cursor-pointer rounded-lg border border-[#1C1D20] bg-[#E6E9E4] p-2 disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveImagesProject(p)}
                    className="cursor-pointer rounded-lg border border-[#1C1D20] bg-[#E6E9E4] px-3 py-1.5 text-xs font-medium"
                  >
                    Screenshots ({p.images.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => togglePublish(p)}
                    title={p.isPublished ? "Unpublish" : "Publish"}
                    className="cursor-pointer rounded-lg border border-[#1C1D20] bg-[#E6E9E4] p-2"
                  >
                    {p.isPublished ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    aria-label="Edit project"
                    className="cursor-pointer rounded-lg border border-[#1C1D20] bg-[#E6E9E4] p-2"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(p)}
                    aria-label="Delete project"
                    className="cursor-pointer rounded-lg border border-red-800/40 bg-red-50 p-2 text-red-900"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#1C1D20]/55 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleSave}
            className="my-auto w-full max-w-2xl rounded-2xl border-2 border-[#1C1D20] bg-[#F2F4F1] p-6 shadow-[8px_10px_0_#1C1D20]"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-hand text-3xl font-bold">
                {editing.id ? "Edit Project" : "New Project"}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="cursor-pointer rounded-full border border-[#1C1D20] p-1.5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="text-sm font-medium">
                Project Title
                <input
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    setEditing({
                      ...editing,
                      title,
                      slug: editing.id ? editing.slug : toSlug(title),
                    });
                  }}
                  className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3 py-2 text-sm"
                />
              </label>

              <label className="text-sm font-medium">
                URL Slug
                <input
                  type="text"
                  required
                  value={editing.slug}
                  onChange={(e) => setEditing({ ...editing, slug: toSlug(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3 py-2 font-mono-tag text-xs"
                />
              </label>

              <label className="text-sm font-medium sm:col-span-2">
                Description
                <textarea
                  rows={3}
                  required
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3 py-2 text-sm"
                />
              </label>

              <label className="text-sm font-medium sm:col-span-2">
                Technologies & Tools (comma-separated)
                <input
                  type="text"
                  value={editing.technologiesText}
                  onChange={(e) => setEditing({ ...editing, technologiesText: e.target.value })}
                  placeholder="React, TypeScript, Cloudflare Workers, D1"
                  className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3 py-2 text-sm"
                />
              </label>

              <label className="text-sm font-medium">
                Live Website URL
                <input
                  type="url"
                  value={editing.liveUrl}
                  onChange={(e) => setEditing({ ...editing, liveUrl: e.target.value })}
                  placeholder="https://..."
                  className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3 py-2 text-sm"
                />
              </label>

              <label className="text-sm font-medium">
                GitHub Repository URL
                <input
                  type="url"
                  value={editing.githubUrl}
                  onChange={(e) => setEditing({ ...editing, githubUrl: e.target.value })}
                  placeholder="https://github.com/..."
                  className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3 py-2 text-sm"
                />
              </label>

              <label className="text-sm font-medium sm:col-span-2">
                Demo Video URL (optional MP4/WebM or link)
                <input
                  type="url"
                  value={editing.videoUrl}
                  onChange={(e) => setEditing({ ...editing, videoUrl: e.target.value })}
                  placeholder="https://..."
                  className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3 py-2 text-sm"
                />
              </label>

              <div className="sm:col-span-2">
                <span className="block text-sm font-medium">Project Thumbnail</span>
                <div className="mt-1.5 flex flex-wrap items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#1C1D20] bg-[#E6E9E4] px-3.5 py-2 text-xs font-medium">
                    <Upload className="h-3.5 w-3.5" />
                    Upload Thumbnail (JPG/PNG/WebP)
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleUploadThumbnail}
                      className="hidden"
                    />
                  </label>
                  {editing.thumbnailKey && (
                    <>
                      <img
                        src={mediaUrl(editing.thumbnailKey)!}
                        alt="Thumbnail preview"
                        className="h-12 w-20 rounded border border-[#1C1D20] object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setEditing({ ...editing, thumbnailKey: null })}
                        className="cursor-pointer text-xs text-red-800 underline"
                      >
                        Remove
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-6 sm:col-span-2">
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={editing.isFeatured}
                    onChange={(e) => setEditing({ ...editing, isFeatured: e.target.checked })}
                  />
                  Mark as Featured
                </label>

                <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={editing.isPublished}
                    onChange={(e) => setEditing({ ...editing, isPublished: e.target.checked })}
                  />
                  Published on Public Site
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="cursor-pointer rounded-xl border border-[#1C1D20] bg-[#E6E9E4] px-4 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="cursor-pointer rounded-xl border border-[#1C1D20] bg-[#1C1D20] px-5 py-2 text-sm font-medium text-[#F2F4F1]"
              >
                {saving ? "Saving..." : "Save Project"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Multi-Screenshot Modal */}
      {activeImagesProject && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1D20]/55 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-2xl rounded-2xl border-2 border-[#1C1D20] bg-[#F2F4F1] p-6 shadow-[8px_10px_0_#1C1D20]">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-hand text-3xl font-bold">
                Screenshots — {activeImagesProject.title}
              </h3>
              <button
                type="button"
                onClick={() => setActiveImagesProject(null)}
                className="cursor-pointer rounded-full border border-[#1C1D20] p-1.5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <label className="mb-4 inline-flex cursor-pointer items-center gap-2 rounded-xl border-2 border-[#1C1D20] bg-[#E6E9E4] px-4 py-2 text-sm font-medium">
              <Upload className="h-4 w-4" />
              Upload Multiple Screenshots
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAttachScreenshots}
                className="hidden"
              />
            </label>

            {activeImagesProject.images.length === 0 ? (
              <p className="text-sm text-[#525760]">No extra screenshots attached yet.</p>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {activeImagesProject.images.map((img) => (
                  <div
                    key={img.id}
                    className="relative overflow-hidden rounded-xl border border-[#1C1D20] bg-[#E6E9E4]"
                  >
                    <img
                      src={mediaUrl(img.r2Key)!}
                      alt={img.caption || activeImagesProject.title}
                      className="aspect-video w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleDeleteScreenshot(activeImagesProject.id, img.id)}
                      aria-label="Delete screenshot"
                      className="absolute right-1.5 top-1.5 cursor-pointer rounded-full border border-[#1C1D20] bg-[#F2F4F1] p-1 text-red-900"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Project?"
        message={`This removes "${deleteTarget?.title ?? ""}" from both the admin CMS and public portfolio gallery.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        busy={saving}
      />
    </div>
  );
}
