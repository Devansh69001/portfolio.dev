import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { mediaUrl } from "@shared/placeholders";
import type { SkillItem } from "@shared/types";
import { ConfirmDialog, useToast } from "../../components/admin/AdminUi.tsx";
import { SKETCH_ICON_CHOICES, SketchSkillIcon } from "../../components/sketch/SketchIconSet.tsx";
import { adminService } from "../../lib/appLayer.ts";

interface SkillDraft {
  id?: string;
  name: string;
  category: string;
  proficiencyLabel: string;
  proficiencyLevel: number;
  description: string;
  iconType: "sketch" | "upload";
  iconValue: string;
  isVisible: boolean;
  displayOrder: number;
}

export function SkillsManagerPage() {
  const { notify } = useToast();
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<SkillDraft | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SkillItem | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      setSkills(await adminService.listSkills());
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Load error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleIconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    try {
      const uploaded = await adminService.uploadMedia(file, "skill");
      setEditing({ ...editing, iconType: "upload", iconValue: uploaded.key });
      notify("success", "Skill icon uploaded.");
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Icon upload failed");
    } finally {
      e.target.value = "";
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      await adminService.saveSkill(editing.id, {
        name: editing.name,
        category: editing.category,
        proficiencyLabel: editing.proficiencyLabel,
        proficiencyLevel: editing.proficiencyLevel,
        description: editing.description,
        iconType: editing.iconType,
        iconValue: editing.iconValue,
        isVisible: editing.isVisible,
        displayOrder: editing.displayOrder,
      });
      notify("success", editing.id ? "Skill updated!" : "Skill added!");
      setEditing(null);
      await load();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const moveOrder = async (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= skills.length) return;
    const next = [...skills];
    const [moved] = next.splice(idx, 1);
    if (!moved) return;
    next.splice(target, 0, moved);
    setSkills(next);
    await adminService.reorderSkills(next.map((s) => s.id));
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await adminService.deleteSkill(deleteTarget.id);
      notify("success", "Skill removed.");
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
            Floating Balloons CMS
          </p>
          <h2 className="mt-1 font-hand text-5xl font-bold text-[#1C1D20]">Skills</h2>
        </div>

        <button
          type="button"
          onClick={() =>
            setEditing({
              name: "",
              category: "",
              proficiencyLabel: "",
              proficiencyLevel: 80,
              description: "",
              iconType: "sketch",
              iconValue: "sparkles",
              isVisible: true,
              displayOrder: skills.length + 1,
            })
          }
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border-2 border-[#1C1D20] bg-[#1C1D20] px-4 py-2.5 text-sm font-medium text-[#F2F4F1] shadow-[3px_4px_0_#FFC928]"
        >
          <Plus className="h-4 w-4" />
          Add Skill Balloon
        </button>
      </div>

      {loading ? (
        <p className="font-hand text-2xl text-[#525760]">Loading skills...</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {skills.map((s, idx) => (
            <div
              key={s.id}
              className="flex items-center justify-between gap-3 rounded-2xl border-2 border-[#1C1D20] bg-[#F2F4F1] p-4 shadow-[4px_5px_0_#D1D5CE]"
            >
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#1C1D20] bg-[#E6E9E4]">
                  {s.iconType === "upload" && mediaUrl(s.iconValue) ? (
                    <img
                      src={mediaUrl(s.iconValue)!}
                      alt={s.name}
                      className="h-6 w-6 object-contain"
                    />
                  ) : (
                    <SketchSkillIcon name={s.iconValue} className="h-6 w-6" />
                  )}
                </div>
                <div>
                  <h3 className="font-hand text-2xl font-bold">{s.name}</h3>
                  <p className="font-mono-tag text-[11px] text-[#525760]">
                    {s.category || "[CATEGORY]"} • {s.proficiencyLabel} ({s.proficiencyLevel}%)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => moveOrder(idx, -1)}
                  disabled={idx === 0}
                  className="cursor-pointer rounded-lg border border-[#1C1D20] bg-[#E6E9E4] p-1.5 disabled:opacity-35"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveOrder(idx, 1)}
                  disabled={idx === skills.length - 1}
                  className="cursor-pointer rounded-lg border border-[#1C1D20] bg-[#E6E9E4] p-1.5 disabled:opacity-35"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      id: s.id,
                      name: s.name,
                      category: s.category,
                      proficiencyLabel: s.proficiencyLabel,
                      proficiencyLevel: s.proficiencyLevel,
                      description: s.description,
                      iconType: s.iconType,
                      iconValue: s.iconValue,
                      isVisible: s.isVisible,
                      displayOrder: s.displayOrder,
                    })
                  }
                  className="cursor-pointer rounded-lg border border-[#1C1D20] bg-[#E6E9E4] p-1.5"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(s)}
                  className="cursor-pointer rounded-lg border border-red-800/40 bg-red-50 p-1.5 text-red-900"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#1C1D20]/55 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleSave}
            className="my-auto w-full max-w-lg rounded-2xl border-2 border-[#1C1D20] bg-[#F2F4F1] p-6 shadow-[8px_10px_0_#1C1D20]"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-hand text-3xl font-bold">
                {editing.id ? "Edit Skill" : "New Skill"}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="cursor-pointer rounded-full border border-[#1C1D20] p-1.5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="text-sm font-medium">
                  Skill Name
                  <input
                    type="text"
                    required
                    value={editing.name}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3 py-2 text-sm"
                  />
                </label>

                <label className="text-sm font-medium">
                  Category
                  <input
                    type="text"
                    value={editing.category}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                    placeholder="Frontend, Systems, Design..."
                    className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3 py-2 text-sm"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="text-sm font-medium">
                  Proficiency Label
                  <input
                    type="text"
                    value={editing.proficiencyLabel}
                    onChange={(e) => setEditing({ ...editing, proficiencyLabel: e.target.value })}
                    placeholder="Advanced, Core, Fluent..."
                    className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3 py-2 text-sm"
                  />
                </label>

                <label className="text-sm font-medium">
                  Proficiency Level ({editing.proficiencyLevel}%)
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={editing.proficiencyLevel}
                    onChange={(e) =>
                      setEditing({ ...editing, proficiencyLevel: Number(e.target.value) })
                    }
                    className="mt-3 w-full accent-[#1C1D20]"
                  />
                </label>
              </div>

              <label className="block text-sm font-medium">
                Notes / Description
                <textarea
                  rows={2}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3 py-2 text-sm"
                />
              </label>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium">Select Sketch Icon or Upload Custom</span>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#1C1D20] bg-[#E6E9E4] px-2.5 py-1 text-xs font-medium">
                    <Upload className="h-3 w-3" />
                    Upload Icon
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleIconUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-6 gap-2">
                  {SKETCH_ICON_CHOICES.map((choice) => {
                    const selected =
                      editing.iconType === "sketch" && editing.iconValue === choice.id;
                    return (
                      <button
                        key={choice.id}
                        type="button"
                        title={choice.label}
                        onClick={() =>
                          setEditing({ ...editing, iconType: "sketch", iconValue: choice.id })
                        }
                        className={`flex h-10 cursor-pointer items-center justify-center rounded-lg border ${
                          selected
                            ? "border-[#1C1D20] bg-[#FFC928]"
                            : "border-[#D1D5CE] bg-[#E6E9E4]/60"
                        }`}
                      >
                        <SketchSkillIcon name={choice.id} className="h-5 w-5" />
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={editing.isVisible}
                  onChange={(e) => setEditing({ ...editing, isVisible: e.target.checked })}
                />
                Visible in Skills Sky
              </label>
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
                {saving ? "Saving..." : "Save Skill"}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Skill?"
        message={`Remove "${deleteTarget?.name ?? ""}" from your skills constellation?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        busy={saving}
      />
    </div>
  );
}
