import { ArrowDown, ArrowUp, Eye, EyeOff, FileText, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { mediaUrl } from "@shared/placeholders";
import type { CertificateItem } from "@shared/types";
import { ConfirmDialog, useToast } from "../../components/admin/AdminUi.tsx";
import { SlotGeneratorBar } from "../../components/admin/SlotGeneratorBar.tsx";
import { adminService } from "../../lib/appLayer.ts";
import { CERTIFICATE_CATEGORIES } from "../../lib/projectMetadata.ts";

interface CertDraft {
  id?: string;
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
}

export function CertificatesManagerPage() {
  const { notify } = useToast();
  const [certs, setCerts] = useState<CertificateItem[]>([]);
  const [assignedSlots, setAssignedSlots] = useState(2);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<CertDraft | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CertificateItem | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const [list, settings] = await Promise.all([
        adminService.listCertificates(),
        adminService.getSettings(),
      ]);
      setCerts(list);
      setAssignedSlots(settings.assignedCertificateSlots);
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Load error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    try {
      const uploaded = await adminService.uploadMedia(file, "certificate");
      setEditing({ ...editing, fileKey: uploaded.key, fileMime: uploaded.mimeType });
      notify("success", "Certificate file uploaded.");
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Upload failed");
    } finally {
      e.target.value = "";
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      await adminService.saveCertificate(editing.id, {
        name: editing.name,
        issuingOrg: editing.issuingOrg,
        issueDate: editing.issueDate,
        category: editing.category,
        description: editing.description,
        credentialUrl: editing.credentialUrl,
        fileKey: editing.fileKey,
        fileMime: editing.fileMime,
        isVisible: editing.isVisible,
        displayOrder: editing.displayOrder,
      });
      notify("success", editing.id ? "Certificate updated!" : "Certificate added!");
      setEditing(null);
      await load();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const toggleVisibility = async (cert: CertificateItem) => {
    await adminService.saveCertificate(cert.id, {
      name: cert.name,
      issuingOrg: cert.issuingOrg,
      issueDate: cert.issueDate,
      category: cert.category,
      description: cert.description,
      credentialUrl: cert.credentialUrl,
      fileKey: cert.fileKey,
      fileMime: cert.fileMime,
      isVisible: !cert.isVisible,
      displayOrder: cert.displayOrder,
    });
    notify("success", cert.isVisible ? "Certificate hidden." : "Certificate visible.");
    await load();
  };

  const moveOrder = async (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= certs.length) return;
    const next = [...certs];
    const [moved] = next.splice(idx, 1);
    if (!moved) return;
    next.splice(target, 0, moved);
    setCerts(next);
    await adminService.reorderCertificates(next.map((c) => c.id));
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await adminService.deleteCertificate(deleteTarget.id);
      notify("success", "Certificate deleted.");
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
            Credentials Archive
          </p>
          <h2 className="mt-1 font-hand text-5xl font-bold text-[#1C1D20]">Certificates</h2>
        </div>

        <button
          type="button"
          onClick={() =>
            setEditing({
              name: "",
              issuingOrg: "",
              issueDate: "",
              category: "",
              description: "",
              credentialUrl: "",
              fileKey: null,
              fileMime: null,
              isVisible: true,
              displayOrder: certs.length + 1,
            })
          }
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border-2 border-[#1C1D20] bg-[#1C1D20] px-4 py-2.5 text-sm font-medium text-[#F2F4F1] shadow-[3px_4px_0_#FFC928]"
        >
          <Plus className="h-4 w-4" />
          Add Certificate
        </button>
      </div>

      <SlotGeneratorBar
        entityLabel="Certificate"
        currentCount={certs.length}
        assignedTarget={assignedSlots}
        onGenerate={async (mode, count) => {
          try {
            const res = await adminService.generateCertificateSlots(mode, count);
            setCerts(res.certificates);
            setAssignedSlots(res.totalCount);
            notify(
              "success",
              res.createdCount > 0
                ? `Auto-generated ${res.createdCount} certificate slot(s)!`
                : "Certificate slots already match or exceed target.",
            );
          } catch (err) {
            notify("error", err instanceof Error ? err.message : "Slot generation failed");
          }
        }}
        onClearPlaceholders={async () => {
          try {
            const res = await adminService.clearEmptyCertificateSlots();
            setCerts(res.certificates);
            setAssignedSlots(res.certificates.length);
            notify("success", `Cleared ${res.removedCount} unused placeholder slot(s).`);
          } catch (err) {
            notify("error", err instanceof Error ? err.message : "Failed to clear placeholders");
          }
        }}
      />

      {loading ? (
        <p className="font-hand text-2xl text-[#525760]">Loading certificates...</p>
      ) : (
        <div className="space-y-4">
          {certs.map((c, idx) => (
            <div
              key={c.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border-2 border-[#1C1D20] bg-[#F2F4F1] p-4 shadow-[4px_5px_0_#D1D5CE] sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#1C1D20] bg-[#E6E9E4]">
                  {c.fileKey && c.fileMime !== "application/pdf" ? (
                    <img
                      src={mediaUrl(c.fileKey)!}
                      alt={c.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <FileText className="h-6 w-6 text-[#525760]" />
                  )}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-hand text-2xl font-bold">{c.name}</h3>
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono-tag text-[10px] ${
                        c.isVisible
                          ? "bg-[#1C1D20] text-[#F2F4F1]"
                          : "border border-dashed border-[#525760] text-[#525760]"
                      }`}
                    >
                      {c.isVisible ? "Visible" : "Hidden"}
                    </span>
                  </div>
                  <p className="text-xs text-[#525760]">
                    {c.issuingOrg} • {c.issueDate}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => moveOrder(idx, -1)}
                  disabled={idx === 0}
                  className="cursor-pointer rounded-lg border border-[#1C1D20] bg-[#E6E9E4] p-2 disabled:opacity-35"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveOrder(idx, 1)}
                  disabled={idx === certs.length - 1}
                  className="cursor-pointer rounded-lg border border-[#1C1D20] bg-[#E6E9E4] p-2 disabled:opacity-35"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleVisibility(c)}
                  className="cursor-pointer rounded-lg border border-[#1C1D20] bg-[#E6E9E4] p-2"
                >
                  {c.isVisible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      id: c.id,
                      name: c.name,
                      issuingOrg: c.issuingOrg,
                      issueDate: c.issueDate,
                      category: c.category,
                      description: c.description,
                      credentialUrl: c.credentialUrl,
                      fileKey: c.fileKey,
                      fileMime: c.fileMime,
                      isVisible: c.isVisible,
                      displayOrder: c.displayOrder,
                    })
                  }
                  className="cursor-pointer rounded-lg border border-[#1C1D20] bg-[#E6E9E4] p-2"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(c)}
                  className="cursor-pointer rounded-lg border border-red-800/40 bg-red-50 p-2 text-red-900"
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
            className="my-auto w-full max-w-xl rounded-2xl border-2 border-[#1C1D20] bg-[#F2F4F1] p-6 shadow-[8px_10px_0_#1C1D20]"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-hand text-3xl font-bold">
                {editing.id ? "Edit Certificate" : "Add Certificate"}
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
              <label className="block text-sm font-medium">
                Certificate Name
                <input
                  type="text"
                  required
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3 py-2 text-sm"
                />
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block text-sm font-medium">
                  Issuing Organisation
                  <input
                    type="text"
                    required
                    value={editing.issuingOrg}
                    onChange={(e) => setEditing({ ...editing, issuingOrg: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3 py-2 text-sm"
                  />
                </label>

                <label className="block text-sm font-medium">
                  Issue Date
                  <input
                    type="text"
                    value={editing.issueDate}
                    onChange={(e) => setEditing({ ...editing, issueDate: e.target.value })}
                    placeholder="e.g. Oct 2026"
                    className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3 py-2 text-sm"
                  />
                </label>
              </div>

              <label className="block text-sm font-medium">
                Category
                <select
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3 py-2 text-sm"
                >
                  <option value="">Choose from the title</option>
                  {CERTIFICATE_CATEGORIES.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-sm font-medium">
                Description
                <textarea
                  rows={2}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3 py-2 text-sm"
                />
              </label>

              <label className="block text-sm font-medium">
                Credential Verification URL
                <input
                  type="url"
                  value={editing.credentialUrl}
                  onChange={(e) => setEditing({ ...editing, credentialUrl: e.target.value })}
                  placeholder="https://..."
                  className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3 py-2 text-sm"
                />
              </label>

              <div>
                <span className="block text-sm font-medium">Certificate File (Image or PDF)</span>
                <div className="mt-1.5 flex flex-wrap items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#1C1D20] bg-[#E6E9E4] px-3.5 py-2 text-xs font-medium">
                    <Upload className="h-3.5 w-3.5" />
                    Upload Image or PDF
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                  {editing.fileKey && (
                    <button
                      type="button"
                      onClick={() => setEditing({ ...editing, fileKey: null, fileMime: null })}
                      className="cursor-pointer text-xs text-red-800 underline"
                    >
                      Remove Attached File
                    </button>
                  )}
                </div>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={editing.isVisible}
                  onChange={(e) => setEditing({ ...editing, isVisible: e.target.checked })}
                />
                Visible on Public Portfolio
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
                {saving ? "Saving..." : "Save Certificate"}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Certificate?"
        message={`Remove "${deleteTarget?.name ?? ""}" from your portfolio?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        busy={saving}
      />
    </div>
  );
}
