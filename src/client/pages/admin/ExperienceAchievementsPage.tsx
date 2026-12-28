import { Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { mediaUrl } from "@shared/placeholders";
import type { AchievementItem, ExperienceItem } from "@shared/types";
import { ConfirmDialog, useToast } from "../../components/admin/AdminUi.tsx";
import { adminService } from "../../lib/appLayer.ts";

export function ExperienceAchievementsPage() {
  const { notify } = useToast();
  const [tab, setTab] = useState<"experience" | "achievement">("experience");
  const [experiences, setExperiences] = useState<ExperienceItem[]>([]);
  const [achievements, setAchievements] = useState<AchievementItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [expDraft, setExpDraft] = useState<{
    id?: string;
    title: string;
    organisation: string;
    startDate: string;
    endDate: string;
    description: string;
    supportingImageKey: string | null;
    isVisible: boolean;
    displayOrder: number;
  } | null>(null);

  const [achDraft, setAchDraft] = useState<{
    id?: string;
    title: string;
    description: string;
    dateLabel: string;
    supportingImageKey: string | null;
    isVisible: boolean;
    displayOrder: number;
  } | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<{
    kind: "experience" | "achievement";
    id: string;
    label: string;
  } | null>(null);

  const load = useCallback(async () => {
    try {
      const [expList, achList] = await Promise.all([
        adminService.listExperiences(),
        adminService.listAchievements(),
      ]);
      setExperiences(expList);
      setAchievements(achList);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSaveExperience = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expDraft) return;
    setSaving(true);
    try {
      await adminService.saveExperience(expDraft.id, {
        title: expDraft.title,
        organisation: expDraft.organisation,
        startDate: expDraft.startDate,
        endDate: expDraft.endDate,
        description: expDraft.description,
        supportingImageKey: expDraft.supportingImageKey,
        isVisible: expDraft.isVisible,
        displayOrder: expDraft.displayOrder,
      });
      notify("success", "Experience saved!");
      setExpDraft(null);
      await load();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAchievement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!achDraft) return;
    setSaving(true);
    try {
      await adminService.saveAchievement(achDraft.id, {
        title: achDraft.title,
        description: achDraft.description,
        dateLabel: achDraft.dateLabel,
        supportingImageKey: achDraft.supportingImageKey,
        isVisible: achDraft.isVisible,
        displayOrder: achDraft.displayOrder,
      });
      notify("success", "Achievement saved!");
      setAchDraft(null);
      await load();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      if (deleteTarget.kind === "experience") {
        await adminService.deleteExperience(deleteTarget.id);
      } else {
        await adminService.deleteAchievement(deleteTarget.id);
      }
      notify("success", "Entry removed.");
      setDeleteTarget(null);
      await load();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Delete failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono-tag text-xs uppercase tracking-widest text-[#525760]">
            Chronicle CMS
          </p>
          <h2 className="mt-1 font-hand text-5xl font-bold text-[#1C1D20]">
            Experience & Achievements
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            if (tab === "experience") {
              setExpDraft({
                title: "",
                organisation: "",
                startDate: "",
                endDate: "",
                description: "",
                supportingImageKey: null,
                isVisible: true,
                displayOrder: experiences.length + 1,
              });
            } else {
              setAchDraft({
                title: "",
                description: "",
                dateLabel: "",
                supportingImageKey: null,
                isVisible: true,
                displayOrder: achievements.length + 1,
              });
            }
          }}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border-2 border-[#1C1D20] bg-[#1C1D20] px-4 py-2.5 text-sm font-medium text-[#F2F4F1] shadow-[3px_4px_0_#FFC928]"
        >
          <Plus className="h-4 w-4" />
          {tab === "experience" ? "Add Experience" : "Add Achievement"}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab("experience")}
          className={`cursor-pointer rounded-xl border-2 border-[#1C1D20] px-4 py-2 text-sm font-medium ${
            tab === "experience" ? "bg-[#1C1D20] text-[#F2F4F1]" : "bg-[#E6E9E4] text-[#1C1D20]"
          }`}
        >
          Experience ({experiences.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("achievement")}
          className={`cursor-pointer rounded-xl border-2 border-[#1C1D20] px-4 py-2 text-sm font-medium ${
            tab === "achievement" ? "bg-[#1C1D20] text-[#F2F4F1]" : "bg-[#E6E9E4] text-[#1C1D20]"
          }`}
        >
          Achievements ({achievements.length})
        </button>
      </div>

      {loading ? (
        <p className="font-hand text-2xl text-[#525760]">Loading entries...</p>
      ) : tab === "experience" ? (
        <div className="space-y-4">
          {experiences.map((exp) => (
            <div
              key={exp.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border-2 border-[#1C1D20] bg-[#F2F4F1] p-4 shadow-[4px_5px_0_#D1D5CE] sm:flex-row sm:items-center"
            >
              <div>
                <h3 className="font-hand text-2xl font-bold">{exp.title}</h3>
                <p className="text-xs text-[#525760]">
                  {exp.organisation} • {exp.startDate} — {exp.endDate}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setExpDraft({ ...exp })}
                  className="cursor-pointer rounded-lg border border-[#1C1D20] bg-[#E6E9E4] p-2"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setDeleteTarget({ kind: "experience", id: exp.id, label: exp.title })
                  }
                  className="cursor-pointer rounded-lg border border-red-800/40 bg-red-50 p-2 text-red-900"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {achievements.map((ach) => (
            <div
              key={ach.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border-2 border-[#1C1D20] bg-[#F2F4F1] p-4 shadow-[4px_5px_0_#D1D5CE] sm:flex-row sm:items-center"
            >
              <div>
                <h3 className="font-hand text-2xl font-bold">{ach.title}</h3>
                <p className="text-xs text-[#525760]">
                  {ach.dateLabel} — {ach.description}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAchDraft({ ...ach })}
                  className="cursor-pointer rounded-lg border border-[#1C1D20] bg-[#E6E9E4] p-2"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setDeleteTarget({ kind: "achievement", id: ach.id, label: ach.title })
                  }
                  className="cursor-pointer rounded-lg border border-red-800/40 bg-red-50 p-2 text-red-900"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Experience Modal */}
      {expDraft && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1D20]/55 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleSaveExperience}
            className="w-full max-w-lg rounded-2xl border-2 border-[#1C1D20] bg-[#F2F4F1] p-6 shadow-[8px_10px_0_#1C1D20]"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-hand text-3xl font-bold">
                {expDraft.id ? "Edit Experience" : "Add Experience"}
              </h3>
              <button
                type="button"
                onClick={() => setExpDraft(null)}
                className="cursor-pointer rounded-full border border-[#1C1D20] p-1.5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <label className="block text-sm font-medium">
                Role / Experience Title
                <input
                  type="text"
                  required
                  value={expDraft.title}
                  onChange={(e) => setExpDraft({ ...expDraft, title: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3 py-2 text-sm"
                />
              </label>

              <label className="block text-sm font-medium">
                Organisation
                <input
                  type="text"
                  required
                  value={expDraft.organisation}
                  onChange={(e) => setExpDraft({ ...expDraft, organisation: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3 py-2 text-sm"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block text-sm font-medium">
                  Start Date
                  <input
                    type="text"
                    value={expDraft.startDate}
                    onChange={(e) => setExpDraft({ ...expDraft, startDate: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3 py-2 text-sm"
                  />
                </label>
                <label className="block text-sm font-medium">
                  End Date
                  <input
                    type="text"
                    value={expDraft.endDate}
                    onChange={(e) => setExpDraft({ ...expDraft, endDate: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3 py-2 text-sm"
                  />
                </label>
              </div>

              <label className="block text-sm font-medium">
                Description
                <textarea
                  rows={3}
                  value={expDraft.description}
                  onChange={(e) => setExpDraft({ ...expDraft, description: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3 py-2 text-sm"
                />
              </label>

              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#1C1D20] bg-[#E6E9E4] px-3 py-1.5 text-xs font-medium">
                  <Upload className="h-3.5 w-3.5" />
                  Supporting Image
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        const up = await adminService.uploadMedia(file, "experience");
                        setExpDraft({ ...expDraft, supportingImageKey: up.key });
                        notify("success", "Image uploaded.");
                      } catch (err) {
                        notify("error", err instanceof Error ? err.message : "Upload failed");
                      }
                    }}
                    className="hidden"
                  />
                </label>
                {expDraft.supportingImageKey && (
                  <img
                    src={mediaUrl(expDraft.supportingImageKey)!}
                    alt="Preview"
                    className="h-10 w-16 rounded border border-[#1C1D20] object-cover"
                  />
                )}
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={expDraft.isVisible}
                  onChange={(e) => setExpDraft({ ...expDraft, isVisible: e.target.checked })}
                />
                Visible on Public Portfolio
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setExpDraft(null)}
                className="cursor-pointer rounded-xl border border-[#1C1D20] bg-[#E6E9E4] px-4 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="cursor-pointer rounded-xl border border-[#1C1D20] bg-[#1C1D20] px-5 py-2 text-sm font-medium text-[#F2F4F1]"
              >
                Save Experience
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Achievement Modal */}
      {achDraft && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1D20]/55 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleSaveAchievement}
            className="w-full max-w-lg rounded-2xl border-2 border-[#1C1D20] bg-[#F2F4F1] p-6 shadow-[8px_10px_0_#1C1D20]"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-hand text-3xl font-bold">
                {achDraft.id ? "Edit Achievement" : "Add Achievement"}
              </h3>
              <button
                type="button"
                onClick={() => setAchDraft(null)}
                className="cursor-pointer rounded-full border border-[#1C1D20] p-1.5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <label className="block text-sm font-medium">
                Achievement Title
                <input
                  type="text"
                  required
                  value={achDraft.title}
                  onChange={(e) => setAchDraft({ ...achDraft, title: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3 py-2 text-sm"
                />
              </label>

              <label className="block text-sm font-medium">
                Date / Label
                <input
                  type="text"
                  value={achDraft.dateLabel}
                  onChange={(e) => setAchDraft({ ...achDraft, dateLabel: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3 py-2 text-sm"
                />
              </label>

              <label className="block text-sm font-medium">
                Description
                <textarea
                  rows={3}
                  value={achDraft.description}
                  onChange={(e) => setAchDraft({ ...achDraft, description: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3 py-2 text-sm"
                />
              </label>

              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#1C1D20] bg-[#E6E9E4] px-3 py-1.5 text-xs font-medium">
                  <Upload className="h-3.5 w-3.5" />
                  Supporting Image
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        const up = await adminService.uploadMedia(file, "achievement");
                        setAchDraft({ ...achDraft, supportingImageKey: up.key });
                        notify("success", "Image uploaded.");
                      } catch (err) {
                        notify("error", err instanceof Error ? err.message : "Upload failed");
                      }
                    }}
                    className="hidden"
                  />
                </label>
                {achDraft.supportingImageKey && (
                  <img
                    src={mediaUrl(achDraft.supportingImageKey)!}
                    alt="Preview"
                    className="h-10 w-16 rounded border border-[#1C1D20] object-cover"
                  />
                )}
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={achDraft.isVisible}
                  onChange={(e) => setAchDraft({ ...achDraft, isVisible: e.target.checked })}
                />
                Visible on Public Portfolio
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setAchDraft(null)}
                className="cursor-pointer rounded-xl border border-[#1C1D20] bg-[#E6E9E4] px-4 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="cursor-pointer rounded-xl border border-[#1C1D20] bg-[#1C1D20] px-5 py-2 text-sm font-medium text-[#F2F4F1]"
              >
                Save Achievement
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Entry?"
        message={`Remove "${deleteTarget?.label ?? ""}" permanently?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        busy={saving}
      />
    </div>
  );
}
