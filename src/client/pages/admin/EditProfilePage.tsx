import { Crop, Plus, RotateCcw, Save, Trash2, Upload } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { mediaUrl } from "@shared/placeholders";
import type { ProfileData, SocialLinkItem, SocialPlatform } from "@shared/types";
import { useToast } from "../../components/admin/AdminUi.tsx";
import { adminService } from "../../lib/appLayer.ts";

export function EditProfilePage() {
  const { notify } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [savedProfile, setSavedProfile] = useState<ProfileData | null>(null);
  const [savedSocials, setSavedSocials] = useState<SocialLinkItem[]>([]);

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [socials, setSocials] = useState<SocialLinkItem[]>([]);

  // Crop modal state for new image upload
  const [pendingCropUrl, setPendingCropUrl] = useState<string | null>(null);
  const [cropDraft, setCropDraft] = useState({ x: 50, y: 50, zoom: 1 });
  const cropImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await adminService.getProfile();
        setSavedProfile(data.profile);
        setSavedSocials(data.socialLinks);
        setProfile(data.profile);
        setSocials(data.socialLinks);
      } catch (err) {
        notify("error", err instanceof Error ? err.message : "Failed to load profile");
      } finally {
        setLoading(false);
      }
    })();
  }, [notify]);

  const handleSelectPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      notify("error", "Please select a JPG, PNG, or WebP image.");
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setPendingCropUrl(objectUrl);
    setCropDraft({ x: 50, y: 50, zoom: 1 });
    e.target.value = "";
  };

  const applyAndUploadCrop = async () => {
    if (!pendingCropUrl || !cropImgRef.current || !profile) return;
    const img = cropImgRef.current;

    const outSize = 640;
    const outHeight = 800; // 4:5 portrait matching storybook polaroid
    const canvas = document.createElement("canvas");
    canvas.width = outSize;
    canvas.height = outHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const srcRatio = img.naturalWidth / img.naturalHeight;
    const dstRatio = outSize / outHeight;

    let drawWidth = img.naturalWidth;
    let drawHeight = img.naturalHeight;
    if (srcRatio > dstRatio) {
      drawWidth = img.naturalHeight * dstRatio;
    } else {
      drawHeight = img.naturalWidth / dstRatio;
    }

    drawWidth /= cropDraft.zoom;
    drawHeight /= cropDraft.zoom;

    const maxOffsetX = Math.max(0, img.naturalWidth - drawWidth);
    const maxOffsetY = Math.max(0, img.naturalHeight - drawHeight);
    const sx = (cropDraft.x / 100) * maxOffsetX;
    const sy = (cropDraft.y / 100) * maxOffsetY;

    ctx.drawImage(img, sx, sy, drawWidth, drawHeight, 0, 0, outSize, outHeight);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", 0.9),
    );
    if (!blob) {
      notify("error", "Failed to process image crop");
      return;
    }

    try {
      const uploaded = await adminService.uploadMedia(blob, "profile", "profile-photo.webp");
      setProfile({
        ...profile,
        profileImageKey: uploaded.key,
        profileImageCrop: { x: 50, y: 50, zoom: 1 },
      });
      URL.revokeObjectURL(pendingCropUrl);
      setPendingCropUrl(null);
      notify("success", "Profile photo uploaded. Click Save Changes to publish.");
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Upload failed");
    }
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !profile) return;
    try {
      const uploaded = await adminService.uploadMedia(file, "resume");
      setProfile({
        ...profile,
        resumeFileKey: uploaded.key,
        resumeFileName: uploaded.originalName,
      });
      notify("success", "Resume PDF uploaded. Click Save Changes to publish.");
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Resume upload failed");
    } finally {
      e.target.value = "";
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    try {
      const [updatedProfile, updatedSocials] = await Promise.all([
        adminService.saveProfile({
          fullName: profile.fullName,
          professionalTitle: profile.professionalTitle,
          shortIntro: profile.shortIntro,
          aboutHeading: profile.aboutHeading,
          aboutDescription: profile.aboutDescription,
          myJourney: profile.myJourney,
          myInterests: profile.myInterests,
          location: profile.location,
          availabilityStatus: profile.availabilityStatus,
          email: profile.email,
          phone: profile.phone,
          profileImageKey: profile.profileImageKey,
          profileImageCrop: profile.profileImageCrop,
          resumeFileKey: profile.resumeFileKey,
          resumeFileName: profile.resumeFileName,
          heroCtaLabel: profile.heroCtaLabel,
        }),
        adminService.saveSocialLinks(socials),
      ]);
      setSavedProfile(updatedProfile);
      setSavedSocials(updatedSocials);
      setProfile(updatedProfile);
      setSocials(updatedSocials);
      notify("success", "Profile and social links saved live!");
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Failed to save changes");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setProfile(savedProfile);
    setSocials(savedSocials);
    notify("success", "Reverted unsaved changes.");
  };

  const addSocialLink = () => {
    setSocials((prev) => [
      ...prev,
      {
        id: `social-${crypto.randomUUID().slice(0, 8)}`,
        platform: "other",
        label: "Custom Link",
        url: "",
        isVisible: true,
        displayOrder: prev.length + 1,
      },
    ]);
  };

  if (loading || !profile) {
    return <p className="font-hand text-3xl text-[#525760]">Loading profile editor...</p>;
  }

  const currentPhotoSrc = mediaUrl(profile.profileImageKey);

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono-tag text-xs uppercase tracking-widest text-[#525760]">
            Personal Identity CMS
          </p>
          <h2 className="mt-1 font-hand text-5xl font-bold text-[#1C1D20]">Edit Profile</h2>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleCancel}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#1C1D20] bg-[#E6E9E4] px-4 py-2 text-sm font-medium"
          >
            <RotateCcw className="h-4 w-4" />
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#1C1D20] bg-[#1C1D20] px-5 py-2 text-sm font-medium text-[#F2F4F1] shadow-[3px_4px_0_#FFC928] disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      {/* Profile Photo & Positioning */}
      <section className="rounded-2xl border-2 border-[#1C1D20] bg-[#E6E9E4]/60 p-6 shadow-[4px_5px_0_#FFC928]">
        <h3 className="font-hand text-3xl font-bold text-[#1C1D20]">
          Profile Image & Framing
        </h3>

        <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-[220px_1fr]">
          <div className="aspect-[4/5] w-full max-w-[220px] overflow-hidden rounded-xl border-2 border-[#1C1D20] bg-[#F2F4F1]">
            {currentPhotoSrc ? (
              <img
                src={currentPhotoSrc}
                alt={profile.fullName}
                className="h-full w-full object-cover"
                style={{
                  objectPosition: `${profile.profileImageCrop.x}% ${profile.profileImageCrop.y}%`,
                  transform: `scale(${profile.profileImageCrop.zoom})`,
                }}
              />
            ) : (
              <div className="flex h-full items-center justify-center p-4 text-center font-mono-tag text-xs text-[#525760]">
                [PROFILE IMAGE]
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border-2 border-[#1C1D20] bg-[#F2F4F1] px-4 py-2 text-sm font-medium hover:bg-[#FFC928]/40">
                <Upload className="h-4 w-4" />
                {currentPhotoSrc ? "Replace Photo (JPG/PNG/WebP)" : "Upload Photo (JPG/PNG/WebP)"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleSelectPhoto}
                  className="hidden"
                />
              </label>

              {profile.profileImageKey && (
                <button
                  type="button"
                  onClick={() => setProfile({ ...profile, profileImageKey: null })}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-red-800/40 bg-red-50 px-3.5 py-2 text-sm font-medium text-red-900"
                >
                  <Trash2 className="h-4 w-4" />
                  Remove Photo
                </button>
              )}
            </div>

            {currentPhotoSrc && (
              <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#525760]/50 bg-[#F2F4F1] p-4 sm:grid-cols-3">
                <label className="text-xs font-medium text-[#1C1D20]">
                  Horizontal Position ({profile.profileImageCrop.x}%)
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={profile.profileImageCrop.x}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        profileImageCrop: {
                          ...profile.profileImageCrop,
                          x: Number(e.target.value),
                        },
                      })
                    }
                    className="mt-1 w-full accent-[#1C1D20]"
                  />
                </label>
                <label className="text-xs font-medium text-[#1C1D20]">
                  Vertical Position ({profile.profileImageCrop.y}%)
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={profile.profileImageCrop.y}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        profileImageCrop: {
                          ...profile.profileImageCrop,
                          y: Number(e.target.value),
                        },
                      })
                    }
                    className="mt-1 w-full accent-[#1C1D20]"
                  />
                </label>
                <label className="text-xs font-medium text-[#1C1D20]">
                  Zoom ({profile.profileImageCrop.zoom.toFixed(2)}x)
                  <input
                    type="range"
                    min={1}
                    max={2.5}
                    step={0.05}
                    value={profile.profileImageCrop.zoom}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        profileImageCrop: {
                          ...profile.profileImageCrop,
                          zoom: Number(e.target.value),
                        },
                      })
                    }
                    className="mt-1 w-full accent-[#1C1D20]"
                  />
                </label>
              </div>
            )}

            {/* Resume PDF Upload */}
            <div className="flex flex-wrap items-center gap-3 border-t border-dashed border-[#525760] pt-4">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#1C1D20] bg-[#F2F4F1] px-4 py-2 text-xs font-medium">
                <Upload className="h-3.5 w-3.5" />
                {profile.resumeFileKey ? "Replace Resume PDF" : "Upload Resume PDF"}
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={handleResumeUpload}
                  className="hidden"
                />
              </label>
              {profile.resumeFileKey && (
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono-tag text-[#1C1D20]">
                    {profile.resumeFileName || "resume.pdf"}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setProfile({ ...profile, resumeFileKey: null, resumeFileName: null })
                    }
                    className="cursor-pointer text-red-800 underline"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Personal & Hero / About Copy */}
      <section className="grid grid-cols-1 gap-5 rounded-2xl border-2 border-[#1C1D20] bg-[#F2F4F1] p-6 shadow-[4px_5px_0_#D1D5CE] md:grid-cols-2">
        <h3 className="font-hand text-3xl font-bold text-[#1C1D20] md:col-span-2">
          Personal Information, Hero & About Copy
        </h3>

        <label className="block text-sm font-medium">
          Full Name
          <input
            type="text"
            required
            value={profile.fullName}
            onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3.5 py-2 text-sm"
          />
        </label>

        <label className="block text-sm font-medium">
          Professional Title
          <input
            type="text"
            required
            value={profile.professionalTitle}
            onChange={(e) => setProfile({ ...profile, professionalTitle: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3.5 py-2 text-sm"
          />
        </label>

        <label className="block text-sm font-medium md:col-span-2">
          Short Introduction (Hero)
          <textarea
            rows={2}
            required
            value={profile.shortIntro}
            onChange={(e) => setProfile({ ...profile, shortIntro: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3.5 py-2 text-sm"
          />
        </label>

        <label className="block text-sm font-medium">
          Email Address
          <input
            type="text"
            value={profile.email}
            onChange={(e) => setProfile({ ...profile, email: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3.5 py-2 text-sm"
          />
        </label>

        <label className="block text-sm font-medium">
          Phone Number (public)
          <input
            type="tel"
            value={profile.phone}
            onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3.5 py-2 text-sm"
          />
        </label>

        <label className="block text-sm font-medium">
          Location
          <input
            type="text"
            value={profile.location}
            onChange={(e) => setProfile({ ...profile, location: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3.5 py-2 text-sm"
          />
        </label>

        <label className="block text-sm font-medium">
          Availability Status
          <input
            type="text"
            value={profile.availabilityStatus}
            onChange={(e) => setProfile({ ...profile, availabilityStatus: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3.5 py-2 text-sm"
          />
        </label>

        <label className="block text-sm font-medium">
          Hero Button Text
          <input
            type="text"
            required
            value={profile.heroCtaLabel}
            onChange={(e) => setProfile({ ...profile, heroCtaLabel: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3.5 py-2 text-sm"
          />
        </label>

        <label className="block text-sm font-medium md:col-span-2">
          About Me Heading
          <input
            type="text"
            required
            value={profile.aboutHeading}
            onChange={(e) => setProfile({ ...profile, aboutHeading: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3.5 py-2 text-sm"
          />
        </label>

        <label className="block text-sm font-medium md:col-span-2">
          About Me Description
          <textarea
            rows={4}
            required
            value={profile.aboutDescription}
            onChange={(e) => setProfile({ ...profile, aboutDescription: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3.5 py-2 text-sm"
          />
        </label>

        <label className="block text-sm font-medium md:col-span-2">
          My Journey (one milestone per line)
          <textarea
            rows={3}
            value={profile.myJourney}
            onChange={(e) => setProfile({ ...profile, myJourney: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3.5 py-2 text-sm"
          />
        </label>

        <label className="block text-sm font-medium md:col-span-2">
          My Interests (comma-separated)
          <input
            type="text"
            value={profile.myInterests}
            onChange={(e) => setProfile({ ...profile, myInterests: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#1C1D20] bg-[#E6E9E4]/50 px-3.5 py-2 text-sm"
          />
        </label>
      </section>

      {/* Social Media & Links */}
      <section className="rounded-2xl border-2 border-[#1C1D20] bg-[#F2F4F1] p-6 shadow-[4px_5px_0_#D1D5CE]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-hand text-3xl font-bold text-[#1C1D20]">
              Social & Professional Links
            </h3>
            <p className="text-xs text-[#525760]">
              Toggle visibility or add custom links without touching code.
            </p>
          </div>
          <button
            type="button"
            onClick={addSocialLink}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#1C1D20] bg-[#E6E9E4] px-3.5 py-2 text-xs font-medium"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Link
          </button>
        </div>

        <div className="space-y-3">
          {socials.map((item, idx) => (
            <div
              key={item.id}
              className="grid grid-cols-1 items-center gap-3 rounded-xl border border-[#D1D5CE] bg-[#E6E9E4]/40 p-3 md:grid-cols-[130px_1fr_1.4fr_auto_auto]"
            >
              <select
                value={item.platform}
                onChange={(e) => {
                  const next = [...socials];
                  next[idx] = { ...item, platform: e.target.value as SocialPlatform };
                  setSocials(next);
                }}
                className="rounded-lg border border-[#1C1D20] bg-[#F2F4F1] px-2.5 py-2 text-xs"
              >
                <option value="github">GitHub</option>
                <option value="linkedin">LinkedIn</option>
                <option value="instagram">Instagram</option>
                <option value="website">Website</option>
                <option value="email">Email</option>
                <option value="other">Other</option>
              </select>

              <input
                type="text"
                value={item.label}
                onChange={(e) => {
                  const next = [...socials];
                  next[idx] = { ...item, label: e.target.value };
                  setSocials(next);
                }}
                placeholder="Label"
                className="rounded-lg border border-[#1C1D20] bg-[#F2F4F1] px-3 py-2 text-xs"
              />

              <input
                type="text"
                value={item.url}
                onChange={(e) => {
                  const next = [...socials];
                  next[idx] = { ...item, url: e.target.value };
                  setSocials(next);
                }}
                placeholder="https://..."
                className="rounded-lg border border-[#1C1D20] bg-[#F2F4F1] px-3 py-2 text-xs"
              />

              <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs">
                <input
                  type="checkbox"
                  checked={item.isVisible}
                  onChange={(e) => {
                    const next = [...socials];
                    next[idx] = { ...item, isVisible: e.target.checked };
                    setSocials(next);
                  }}
                />
                Visible
              </label>

              <button
                type="button"
                onClick={() => setSocials((prev) => prev.filter((_, i) => i !== idx))}
                aria-label="Remove social link"
                className="cursor-pointer rounded-lg p-1.5 text-red-800 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Crop Modal */}
      {pendingCropUrl && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1D20]/60 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-lg rounded-2xl border-2 border-[#1C1D20] bg-[#F2F4F1] p-6 shadow-[8px_10px_0_#1C1D20]">
            <div className="mb-4 flex items-center gap-2">
              <Crop className="h-5 w-5" />
              <h3 className="font-hand text-3xl font-bold">Crop & Frame Profile Photo</h3>
            </div>

            <div className="mx-auto aspect-[4/5] w-56 overflow-hidden rounded-xl border-2 border-[#1C1D20] bg-[#E6E9E4]">
              <img
                ref={cropImgRef}
                src={pendingCropUrl}
                alt="Crop preview"
                className="h-full w-full object-cover"
                style={{
                  objectPosition: `${cropDraft.x}% ${cropDraft.y}%`,
                  transform: `scale(${cropDraft.zoom})`,
                }}
              />
            </div>

            <div className="mt-4 space-y-2.5">
              <label className="block text-xs font-medium">
                Horizontal Focal ({cropDraft.x}%)
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={cropDraft.x}
                  onChange={(e) => setCropDraft({ ...cropDraft, x: Number(e.target.value) })}
                  className="w-full accent-[#1C1D20]"
                />
              </label>
              <label className="block text-xs font-medium">
                Vertical Focal ({cropDraft.y}%)
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={cropDraft.y}
                  onChange={(e) => setCropDraft({ ...cropDraft, y: Number(e.target.value) })}
                  className="w-full accent-[#1C1D20]"
                />
              </label>
              <label className="block text-xs font-medium">
                Zoom ({cropDraft.zoom.toFixed(2)}x)
                <input
                  type="range"
                  min={1}
                  max={2.5}
                  step={0.05}
                  value={cropDraft.zoom}
                  onChange={(e) => setCropDraft({ ...cropDraft, zoom: Number(e.target.value) })}
                  className="w-full accent-[#1C1D20]"
                />
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  URL.revokeObjectURL(pendingCropUrl);
                  setPendingCropUrl(null);
                }}
                className="cursor-pointer rounded-xl border border-[#1C1D20] bg-[#E6E9E4] px-4 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={applyAndUploadCrop}
                className="cursor-pointer rounded-xl border border-[#1C1D20] bg-[#1C1D20] px-4 py-2 text-sm font-medium text-[#F2F4F1]"
              >
                Crop & Upload
              </button>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
