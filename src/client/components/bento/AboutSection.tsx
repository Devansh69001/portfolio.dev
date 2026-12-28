import { motion, useReducedMotion } from "framer-motion";
import {
  Award,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  FileCheck2,
  Github,
  GraduationCap,
  Linkedin,
  MapPin,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { mediaUrl } from "@shared/placeholders";
import type { CertificateItem, ProfileData, SocialLinkItem } from "@shared/types";
import { MagneticButton } from "./MagneticButton.tsx";

const TARGET_ROLES = [
  "Data Analyst",
  "Data Engineer",
  "Business Analyst",
  "AI Engineer",
  "Machine Learning Engineer",
  "Python Developer",
];

export function AboutSection({
  profile,
  socialLinks,
  certificates,
  onInspectCertificate,
  onNavigateSection,
  onOpenAdminProfile,
}: {
  profile: ProfileData;
  socialLinks: SocialLinkItem[];
  certificates: CertificateItem[];
  onInspectCertificate: (cert: CertificateItem) => void;
  onNavigateSection: (id: string) => void;
  onOpenAdminProfile: () => void;
}) {
  const reduced = useReducedMotion();
  const [showAllCerts, setShowAllCerts] = useState(false);
  const profileImg = mediaUrl(profile.profileImageKey);
  const resumeHref = mediaUrl(profile.resumeFileKey);

  const github = socialLinks.find((s) => s.platform === "github" && s.isVisible && s.url);
  const linkedin = socialLinks.find((s) => s.platform === "linkedin" && s.isVisible && s.url);

  const interests = profile.myInterests
    .split(/[,;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <section
      id="about"
      aria-label="About Profile and Certificates"
      className="mx-auto max-w-7xl border-t border-[#F2F4F1]/12 px-4 py-16 sm:px-8 sm:py-24"
    >
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#FFC928]">
            02 // PROFILE &amp; CREDENTIALS
          </span>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#F2F4F1] sm:text-4xl">
            About, Photo &amp; Profile Certificates
          </h2>
        </div>

        <MagneticButton
          onClick={onOpenAdminProfile}
          strength={0.22}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#FFC928]/45 bg-[#23252A] px-4 py-2 font-mono-tech text-xs font-medium text-[#FFC928] transition-colors hover:bg-[#FFC928] hover:text-[#1C1D20]"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Edit Profile, Photo &amp; Docs
        </MagneticButton>
      </div>

      {/* Split Layout: Left Portrait & Academic Metadata | Right Narrative & Profile Certificates */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[0.82fr_1.18fr] lg:gap-10">
        {/* Left Column */}
        <motion.div
          initial={reduced ? false : { opacity: 0.45, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.55 }}
          className="space-y-4"
        >
          <div className="bento-card overflow-hidden rounded-2xl p-3">
            <div className="aspect-[4/5] w-full overflow-hidden rounded-xl border border-[#F2F4F1]/15 bg-[#F2F4F1]">
              {profileImg ? (
                <img
                  src={profileImg}
                  alt={profile.fullName}
                  loading="lazy"
                  className="h-full w-full object-cover"
                  style={{
                    objectPosition: `${profile.profileImageCrop.x}% ${profile.profileImageCrop.y}%`,
                    transform: `scale(${profile.profileImageCrop.zoom})`,
                  }}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#23252A] font-mono-tech text-xs text-[#A4AAB0]">
                  [PROFILE PHOTOGRAPH]
                </div>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-2 pb-1">
              <div>
                <p className="font-display text-lg font-semibold text-[#F2F4F1]">
                  {profile.fullName}
                </p>
                <p className="flex items-center gap-1.5 text-xs text-[#A4AAB0]">
                  <MapPin className="h-3.5 w-3.5 text-[#FFC928]" />
                  {profile.location}
                </p>
              </div>
              <span className="rounded-md border border-[#FFC928]/45 bg-[#FFC928]/10 px-2.5 py-1 font-mono-tech text-[10px] text-[#FFC928]">
                B.E. 2023–PRESENT
              </span>
            </div>
          </div>

          <div className="bento-card rounded-2xl p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#F2F4F1]/15 bg-[#151619] text-[#FFC928]">
                <GraduationCap className="h-4 w-4" />
              </div>
              <div>
                <p className="font-display text-sm font-semibold text-[#F2F4F1]">
                  B.E. Artificial Intelligence &amp; Data Science
                </p>
                <p className="mt-0.5 text-xs text-[#A4AAB0]">
                  Don Bosco Institute of Technology (DBIT), Bengaluru • VTU
                </p>
                <p className="mt-1.5 font-mono-tech text-[11px] text-[#A4AAB0]">
                  CGPA: 8.5 / 10 (self-reported on public profile)
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right Column */}
        <motion.div
          initial={reduced ? false : { opacity: 0.45, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.55, delay: 0.08 }}
          className="bento-card flex flex-col justify-between rounded-2xl p-6 sm:p-8"
        >
          <div className="space-y-6">
            <div>
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#FFC928]">
                {profile.aboutHeading}
              </span>
              <p className="mt-3 text-base leading-relaxed text-[#F2F4F1]/90">
                {profile.aboutDescription}
              </p>
            </div>

            {/* Current Areas of Learning */}
            <div className="border-t border-[#F2F4F1]/12 pt-5">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#FFC928]" />
                <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-[#F2F4F1]">
                  Current Areas of Learning &amp; Exploration
                </h3>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {interests.map((interest) => (
                  <span
                    key={interest}
                    className="rounded-lg border border-[#F2F4F1]/12 bg-[#151619] px-3 py-1.5 font-mono-tech text-xs text-[#F2F4F1]/90"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>

            {/* Certificates Displayed Directly on Their Profile */}
            <div className="border-t border-[#F2F4F1]/12 pt-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-[#FFC928]" />
                  <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-[#F2F4F1]">
                    Verified Certificates on Profile ({certificates.length})
                  </h3>
                </div>
                <MagneticButton
                  onClick={() => onNavigateSection("certificates")}
                  strength={0.18}
                  className="cursor-pointer font-mono-tech text-[11px] text-[#FFC928] hover:underline"
                >
                  Open Full Archive →
                </MagneticButton>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {(showAllCerts ? certificates : certificates.slice(0, 6)).map((cert) => {
                  const hasPdf = cert.fileMime === "application/pdf";
                  return (
                    <MagneticButton
                      key={cert.id}
                      onClick={() => onInspectCertificate(cert)}
                      strength={0.14}
                      className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-[#F2F4F1]/12 bg-[#151619] px-3.5 py-2.5 text-left transition-colors hover:border-[#FFC928]"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-display text-xs font-semibold text-[#F2F4F1]">
                          {cert.name}
                        </p>
                        <p className="truncate font-mono-tech text-[10px] text-[#A4AAB0]">
                          {cert.issuingOrg}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded px-1.5 py-0.5 font-mono-tech text-[9px] uppercase ${
                          hasPdf
                            ? "bg-[#FFC928] font-bold text-[#1C1D20]"
                            : "border border-[#F2F4F1]/15 text-[#A4AAB0]"
                        }`}
                      >
                        {hasPdf ? "PDF" : cert.issueDate || "VERIFIED"}
                      </span>
                    </MagneticButton>
                  );
                })}
              </div>
              {certificates.length > 6 && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAllCerts((prev) => !prev)}
                    className="inline-flex cursor-pointer items-center gap-1.5 font-mono-tech text-[11px] text-[#FFC928] hover:underline"
                  >
                    {showAllCerts ? (
                      <>
                        <ChevronUp className="h-3.5 w-3.5" />
                        Show Top 6 on Profile
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-3.5 w-3.5" />
                        Show All {certificates.length} Certificates on Profile
                      </>
                    )}
                  </button>
                  <span className="flex items-center gap-1.5 font-mono-tech text-[10px] text-[#A4AAB0]">
                    <FileCheck2 className="h-3.5 w-3.5 text-[#FFC928]" />
                    Object Wipe preview enabled
                  </span>
                </div>
              )}
            </div>

            {/* Target Roles (explicitly framed as career direction, never prior jobs) */}
            <div className="border-t border-[#F2F4F1]/12 pt-5">
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#A4AAB0]">
                Career Direction (Target Entry-Level Roles — Not Past Titles)
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {TARGET_ROLES.map((role) => (
                  <span
                    key={role}
                    className="rounded-md border border-[#FFC928]/35 bg-[#FFC928]/10 px-2.5 py-1 text-xs font-medium text-[#F2F4F1]"
                  >
                    {role}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Resume & Verified Profile Links */}
          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#F2F4F1]/12 pt-6">
            {resumeHref ? (
              <MagneticButton
                href={resumeHref}
                download
                strength={0.2}
                className="inline-flex items-center gap-2 rounded-xl bg-[#FFC928] px-5 py-2.5 font-display text-xs font-bold text-[#1C1D20] transition-colors hover:bg-[#F2F4F1]"
              >
                <Download className="h-4 w-4" />
                Download One-Page Resume ({profile.resumeFileName || "PDF"})
              </MagneticButton>
            ) : (
              <MagneticButton
                onClick={onOpenAdminProfile}
                strength={0.18}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[#FFC928]/50 bg-[#151619] px-4 py-2.5 font-mono-tech text-xs text-[#FFC928] hover:border-[#FFC928]"
              >
                Upload Resume PDF in Admin CMS
              </MagneticButton>
            )}

            {linkedin && (
              <MagneticButton
                href={linkedin.url}
                strength={0.2}
                className="inline-flex items-center gap-2 rounded-xl border border-[#F2F4F1]/15 bg-[#151619] px-4 py-2.5 text-xs font-medium text-[#F2F4F1] transition-colors hover:border-[#FFC928]"
              >
                <Linkedin className="h-4 w-4 text-[#FFC928]" />
                LinkedIn
                <ExternalLink className="h-3 w-3 text-[#A4AAB0]" />
              </MagneticButton>
            )}

            {github && (
              <MagneticButton
                href={github.url}
                strength={0.2}
                className="inline-flex items-center gap-2 rounded-xl border border-[#F2F4F1]/15 bg-[#151619] px-4 py-2.5 text-xs font-medium text-[#F2F4F1] transition-colors hover:border-[#FFC928]"
              >
                <Github className="h-4 w-4 text-[#F2F4F1]" />
                GitHub
                <ExternalLink className="h-3 w-3 text-[#A4AAB0]" />
              </MagneticButton>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
