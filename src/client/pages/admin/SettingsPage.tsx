import { RotateCcw, Save, Upload } from "lucide-react";
import { useEffect, useState } from "react";
import { mediaUrl } from "@shared/placeholders";
import type { PortfolioSettings, SectionVisibility, ThemePreset } from "@shared/types";
import { useToast } from "../../components/admin/AdminUi.tsx";
import { adminService } from "../../lib/appLayer.ts";

export function SettingsPage() {
  const { notify } = useToast();
  const [saved, setSaved] = useState<PortfolioSettings | null>(null);
  const [settings, setSettings] = useState<PortfolioSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const data = await adminService.getSettings();
        setSaved(data);
        setSettings(data);
      } catch (err) {
        notify("error", err instanceof Error ? err.message : "Load error");
      } finally {
        setLoading(false);
      }
    })();
  }, [notify]);

  const handleFaviconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !settings) return;
    try {
      const uploaded = await adminService.uploadMedia(file, "favicon");
      setSettings({ ...settings, faviconKey: uploaded.key });
      notify("success", "Favicon uploaded. Save settings to apply.");
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Upload failed");
    } finally {
      e.target.value = "";
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      const updated = await adminService.saveSettings({
        siteTitle: settings.siteTitle,
        siteDescription: settings.siteDescription,
        faviconKey: settings.faviconKey,
        heroEyebrow: settings.heroEyebrow,
        navLabels: settings.navLabels,
        sectionVisibility: settings.sectionVisibility,
        contactHeading: settings.contactHeading,
        contactMessage: settings.contactMessage,
        contactFormLabels: settings.contactFormLabels,
        footerText: settings.footerText,
        themePreset: settings.themePreset,
        assignedProjectSlots: settings.assignedProjectSlots,
        assignedCertificateSlots: settings.assignedCertificateSlots,
      });
      setSaved(updated);
      setSettings(updated);
      notify("success", "Portfolio settings saved!");
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !settings) {
    return <p className="font-hand text-2xl text-[#525760]">Loading settings...</p>;
  }

  const visibilityKeys: Array<{ key: keyof SectionVisibility; label: string }> = [
    { key: "hero", label: "Hero Section" },
    { key: "about", label: "About Me Section" },
    { key: "skills", label: "Skills Balloons Section" },
    { key: "projects", label: "Projects Cityscape Section" },
    { key: "experience", label: "Experience Timeline" },
    { key: "achievements", label: "Achievements Cards" },
    { key: "certificates", label: "Certificates Archive" },
    { key: "contact", label: "Contact & Form Section" },
  ];

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono-tag text-xs uppercase tracking-widest text-[#525760]">
            Site Configuration
          </p>
          <h2 className="mt-1 font-hand text-5xl font-bold text-[#1C1D20]">
            Portfolio Settings
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setSettings(saved);
              notify("success", "Changes discarded.");
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#1C1D20] bg-[#E6E9E4] px-4 py-2 text-sm font-medium"
          >
            <RotateCcw className="h-4 w-4" />
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#1C1D20] bg-[#1C1D20] px-5 py-2 text-sm font-medium text-[#F2F4F1] shadow-[3px_4px_0_#FFC928]"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </div>

      {/* General & Metadata */}
      <section className="grid grid-cols-1 gap-4 rounded-2xl border-2 border-[#1C1D20] bg-[#F2F4F1] p-6 shadow-[4px_5px_0_#D1D5CE] md:grid-cols-2">
        <h3 className="font-hand text-3xl font-bold md:col-span-2">Identity & Browser Meta</h3>

        <label className="block text-sm font-medium">
          Website Title
          <input
            type="text"
            required
            value={settings.siteTitle}
            onChange={(e) => setSettings({ ...settings, siteTitle: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3.5 py-2 text-sm"
          />
        </label>

        <label className="block text-sm font-medium">
          Hero Eyebrow Badge
          <input
            type="text"
            required
            value={settings.heroEyebrow}
            onChange={(e) => setSettings({ ...settings, heroEyebrow: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3.5 py-2 text-sm"
          />
        </label>

        <label className="block text-sm font-medium md:col-span-2">
          Website Description (Meta)
          <textarea
            rows={2}
            required
            value={settings.siteDescription}
            onChange={(e) => setSettings({ ...settings, siteDescription: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3.5 py-2 text-sm"
          />
        </label>

        <label className="block text-sm font-medium">
          Paper Theme Preset
          <select
            value={settings.themePreset}
            onChange={(e) =>
              setSettings({ ...settings, themePreset: e.target.value as ThemePreset })
            }
            className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3.5 py-2 text-sm"
          >
            <option value="warm-ivory">Warm Ivory (#F2F4F1)</option>
            <option value="parchment-cream">Parchment Cream (#F4EFE2)</option>
            <option value="soft-sepia">Soft Sepia (#F7F3EA)</option>
          </select>
        </label>

        <label className="block text-sm font-medium">
          Assigned Project Slots (Auto-Generates Missing Slots)
          <input
            type="number"
            min={0}
            max={50}
            value={settings.assignedProjectSlots}
            onChange={(e) =>
              setSettings({
                ...settings,
                assignedProjectSlots: Math.max(0, Math.min(50, Number(e.target.value) || 0)),
              })
            }
            className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3.5 py-2 text-sm"
          />
        </label>

        <label className="block text-sm font-medium">
          Assigned Certificate Slots (Auto-Generates Missing Slots)
          <input
            type="number"
            min={0}
            max={50}
            value={settings.assignedCertificateSlots}
            onChange={(e) =>
              setSettings({
                ...settings,
                assignedCertificateSlots: Math.max(0, Math.min(50, Number(e.target.value) || 0)),
              })
            }
            className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3.5 py-2 text-sm"
          />
        </label>

        <div className="flex flex-col justify-end">
          <span className="mb-1 text-sm font-medium">Browser Favicon (PNG or ICO)</span>
          <div className="flex items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#1C1D20] bg-[#E6E9E4] px-3.5 py-2 text-xs font-medium">
              <Upload className="h-3.5 w-3.5" />
              Upload Favicon
              <input
                type="file"
                accept="image/png,image/x-icon"
                onChange={handleFaviconUpload}
                className="hidden"
              />
            </label>
            {settings.faviconKey && (
              <img
                src={mediaUrl(settings.faviconKey)!}
                alt="Favicon"
                className="h-8 w-8 rounded border border-[#1C1D20]"
              />
            )}
          </div>
        </div>
      </section>

      {/* Section Visibility Toggles */}
      <section className="rounded-2xl border-2 border-[#1C1D20] bg-[#F2F4F1] p-6 shadow-[4px_5px_0_#D1D5CE]">
        <h3 className="font-hand text-3xl font-bold">Section Visibility</h3>
        <p className="text-xs text-[#525760]">
          Hide or show any public chapter without deleting its saved content.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
          {visibilityKeys.map(({ key, label }) => (
            <label
              key={key}
              className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#D1D5CE] bg-[#E6E9E4]/50 px-3.5 py-2.5 text-sm"
            >
              <input
                type="checkbox"
                checked={settings.sectionVisibility[key]}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    sectionVisibility: {
                      ...settings.sectionVisibility,
                      [key]: e.target.checked,
                    },
                  })
                }
              />
              {label}
            </label>
          ))}
        </div>
      </section>

      {/* Navigation & Contact / Footer Labels */}
      <section className="grid grid-cols-1 gap-4 rounded-2xl border-2 border-[#1C1D20] bg-[#F2F4F1] p-6 shadow-[4px_5px_0_#D1D5CE] md:grid-cols-3">
        <h3 className="font-hand text-3xl font-bold md:col-span-3">
          Navigation Labels, Contact & Footer
        </h3>

        {(["home", "about", "skills", "projects", "experience", "contact"] as const).map((k) => (
          <label key={k} className="block text-sm font-medium capitalize">
            Nav: {k}
            <input
              type="text"
              required
              value={settings.navLabels[k]}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  navLabels: { ...settings.navLabels, [k]: e.target.value },
                })
              }
              className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3 py-2 text-sm"
            />
          </label>
        ))}

        <label className="block text-sm font-medium md:col-span-3">
          Contact Heading
          <input
            type="text"
            required
            value={settings.contactHeading}
            onChange={(e) => setSettings({ ...settings, contactHeading: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3.5 py-2 text-sm"
          />
        </label>

        <label className="block text-sm font-medium md:col-span-3">
          Short Contact Message
          <textarea
            rows={2}
            required
            value={settings.contactMessage}
            onChange={(e) => setSettings({ ...settings, contactMessage: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3.5 py-2 text-sm"
          />
        </label>

        <label className="block text-sm font-medium md:col-span-3">
          Footer Text
          <input
            type="text"
            value={settings.footerText}
            onChange={(e) => setSettings({ ...settings, footerText: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3.5 py-2 text-sm"
          />
        </label>
      </section>
    </form>
  );
}
