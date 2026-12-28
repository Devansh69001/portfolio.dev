import {
  Award,
  Code2,
  Cpu,
  Database,
  FileText,
  Github,
  GraduationCap,
  Layers,
  Linkedin,
  Mail,
  Sparkles,
  Terminal,
} from "lucide-react";
import { mediaUrl } from "@shared/placeholders";
import type {
  AchievementItem,
  CertificateItem,
  ProfileData,
  ProjectItem,
  SkillItem,
  SocialLinkItem,
} from "@shared/types";
import { BentoCard } from "./BentoCard.tsx";

interface BentoOverviewProps {
  profile: ProfileData;
  socialLinks: SocialLinkItem[];
  projects: ProjectItem[];
  skills: SkillItem[];
  achievements: AchievementItem[];
  certificates: CertificateItem[];
  onNavigateSection: (id: string) => void;
  onSelectProject: (project: ProjectItem) => void;
}

const STACK_TILE_ICONS = [Code2, Sparkles, Layers, Database, Terminal, Cpu];

export function BentoOverviewSection({
  profile,
  socialLinks,
  projects,
  skills,
  achievements,
  certificates,
  onNavigateSection,
  onSelectProject,
}: BentoOverviewProps) {
  const avatarSrc = mediaUrl(profile.profileImageKey);
  const flagshipProject = projects[0] ?? null;
  const researchProject =
    projects.find((p) => p.slug.includes("virtual-ceo")) ?? projects[1] ?? flagshipProject;
  const researchThumb = researchProject ? mediaUrl(researchProject.thumbnailKey) : null;

  const githubLink = socialLinks.find((s) => s.platform === "github" && s.isVisible && s.url);
  const linkedinLink = socialLinks.find((s) => s.platform === "linkedin" && s.isVisible && s.url);

  const stackPreview = skills.slice(0, 6);
  const topAwards = achievements.slice(0, 2);

  return (
    <section
      id="bento-overview"
      aria-label="Modular Bento Grid Overview"
      className="mx-auto max-w-7xl px-4 py-14 sm:px-8 sm:py-20"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#FFC928]">
            01 // MODULAR OVERVIEW
          </span>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#F2F4F1] sm:text-4xl">
            Engineering &amp; Research Bento
          </h2>
        </div>
        <p className="max-w-md text-xs text-[#A4AAB0] sm:text-sm">
          Evidence-backed architecture across systems, research, awards, and technical stacks.
        </p>
      </div>

      {/* Asymmetric Responsive Modular Bento Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-6 lg:grid-cols-12">
        {/* 1. Profile Intro Card (wide) */}
        <BentoCard
          eyebrow="IDENTITY // PROFILE"
          showCornerArrow
          onClick={() => onNavigateSection("about")}
          className="md:col-span-6 lg:col-span-5"
        >
          <div className="flex h-full flex-col justify-between gap-6">
            <div className="flex items-center gap-3.5">
              <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-[#F2F4F1]/20 bg-[#151619]">
                {avatarSrc ? (
                  <img
                    src={avatarSrc}
                    alt={profile.fullName}
                    className="h-full w-full object-cover"
                    style={{
                      objectPosition: `${profile.profileImageCrop.x}% ${profile.profileImageCrop.y}%`,
                    }}
                  />
                ) : (
                  <span className="flex h-full w-full items-center justify-center font-mono-tech text-xs text-[#A4AAB0]">
                    DG
                  </span>
                )}
              </div>
              <div>
                <p className="font-display text-base font-semibold text-[#F2F4F1]">
                  Hi, I&apos;m {profile.fullName}.
                </p>
                <p className="font-mono-tech text-[11px] text-[#A4AAB0]">
                  B.E. AI &amp; Data Science • DBIT Bengaluru
                </p>
              </div>
            </div>

            <div>
              <h3 className="font-display text-2xl font-semibold leading-snug tracking-tight text-[#F2F4F1]">
                Engineering data-driven systems with practical clarity.
              </h3>
              <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[#A4AAB0]">
                {profile.shortIntro}
              </p>
            </div>
          </div>
        </BentoCard>

        {/* 2. Flagship Case Study Card — ICU Dashboard */}
        <BentoCard
          eyebrow={flagshipProject ? "CASE STUDY // 01" : "FEATURED SYSTEM"}
          accent="gold"
          showCornerArrow
          delay={0.05}
          onClick={() => flagshipProject && onSelectProject(flagshipProject)}
          className="md:col-span-6 lg:col-span-4"
        >
          <div className="flex h-full flex-col justify-between gap-4">
            <div className="rounded-xl border border-[#F2F4F1]/12 bg-[#151619] p-3.5 transition-transform duration-300 group-hover:scale-[1.015]">
              <div className="mb-2 flex items-center justify-between font-mono-tech text-[10px] text-[#FFC928]">
                <span>1ST PLACE • IGNITE AI 2026</span>
                <span className="text-[#A4AAB0]">6 MODULES</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5 font-mono-tech text-[10px]">
                {["Staff", "Patients", "Doctor", "Nurse", "Equip.", "Reports"].map((mod) => (
                  <div
                    key={mod}
                    className="rounded border border-[#F2F4F1]/10 bg-[#23252A] px-2 py-1 text-center text-[#F2F4F1]"
                  >
                    {mod}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-display text-lg font-semibold text-[#F2F4F1]">
                {flagshipProject?.title ?? "ICU Emergency Response Dashboard"}
              </h3>
              <p className="mt-1 font-mono-tech text-[11px] text-[#A4AAB0]">
                {(flagshipProject?.technologies ?? ["Django", "DRF", "MySQL", "JWT"])
                  .slice(0, 4)
                  .join(" · ")}
              </p>
            </div>
          </div>
        </BentoCard>

        {/* 3. Monochrome Social & Quick Archive Matrix (3x2 Tiles) */}
        <BentoCard
          eyebrow="CONNECT // CHANNELS"
          delay={0.1}
          className="md:col-span-3 lg:col-span-3"
        >
          <div className="grid grid-cols-3 gap-2.5">
            {githubLink && (
              <a
                href={githubLink.url}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub profile"
                title="GitHub (@Devansh69001)"
                className="flex aspect-square items-center justify-center rounded-xl border border-[#F2F4F1]/12 bg-[#151619] text-[#F2F4F1] transition-all hover:border-[#FFC928] hover:bg-[#FFC928] hover:text-[#1C1D20]"
              >
                <Github className="h-5 w-5" />
              </a>
            )}
            {linkedinLink && (
              <a
                href={linkedinLink.url}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn profile"
                title="LinkedIn"
                className="flex aspect-square items-center justify-center rounded-xl border border-[#F2F4F1]/12 bg-[#151619] text-[#F2F4F1] transition-all hover:border-[#FFC928] hover:bg-[#FFC928] hover:text-[#1C1D20]"
              >
                <Linkedin className="h-5 w-5" />
              </a>
            )}
            {profile.email && (
              <a
                href={`mailto:${profile.email}`}
                aria-label="Email Devansh Gupta"
                title={profile.email}
                className="flex aspect-square items-center justify-center rounded-xl border border-[#F2F4F1]/12 bg-[#151619] text-[#F2F4F1] transition-all hover:border-[#FFC928] hover:bg-[#FFC928] hover:text-[#1C1D20]"
              >
                <Mail className="h-5 w-5" />
              </a>
            )}
            <button
              type="button"
              onClick={() => onNavigateSection("research")}
              title="NCEAMBT 2025 Research"
              className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-xl border border-[#F2F4F1]/12 bg-[#151619] font-mono-tech text-[10px] text-[#A4AAB0] transition-all hover:border-[#FFC928] hover:text-[#FFC928]"
            >
              <FileText className="mb-1 h-4 w-4 text-[#FFC928]" />
              P042
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection("certificates")}
              title="Certificates Archive"
              className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-xl border border-[#F2F4F1]/12 bg-[#151619] font-mono-tech text-[10px] text-[#A4AAB0] transition-all hover:border-[#FFC928] hover:text-[#FFC928]"
            >
              <span className="font-display text-sm font-bold text-[#F2F4F1]">
                {certificates.length}
              </span>
              Certs
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection("projects")}
              title="All Projects"
              className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-xl border border-[#F2F4F1]/12 bg-[#151619] font-mono-tech text-[10px] text-[#A4AAB0] transition-all hover:border-[#FFC928] hover:text-[#FFC928]"
            >
              <span className="font-display text-sm font-bold text-[#F2F4F1]">
                {projects.length}
              </span>
              Proj.
            </button>
          </div>
          <p className="mt-4 font-mono-tech text-[11px] text-[#A4AAB0]">
            Verified repositories, academic credentials &amp; direct contact links.
          </p>
        </BentoCard>

        {/* 4. Studio Portrait Photo Card (High-Contrast Cloud Frame) */}
        <BentoCard
          delay={0.12}
          onClick={() => onNavigateSection("about")}
          ariaLabel="Open About profile and certificates section"
          className="min-h-[280px] p-0 md:col-span-3 lg:col-span-3 lg:row-span-2"
        >
          <div className="relative h-full min-h-[280px] w-full overflow-hidden rounded-2xl">
            {avatarSrc ? (
              <img
                src={avatarSrc}
                alt={`${profile.fullName} portrait`}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                style={{
                  objectPosition: `${profile.profileImageCrop.x}% ${profile.profileImageCrop.y}%`,
                }}
              />
            ) : (
              <div className="tech-dot-matrix flex h-full w-full flex-col items-center justify-center bg-[#23252A] p-6 text-center">
                <span className="font-mono-tech text-xs text-[#A4AAB0]">[PROFILE IMAGE]</span>
              </div>
            )}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1C1D20] via-[#1C1D20]/80 to-transparent p-5">
              <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#FFC928]">
                PROFILE + {certificates.length} CERTS
              </span>
              <p className="mt-0.5 font-display text-lg font-semibold text-[#F2F4F1]">
                {profile.fullName}
              </p>
              <p className="text-xs text-[#A4AAB0]">{profile.location}</p>
            </div>
          </div>
        </BentoCard>

        {/* 5. Tech Arsenal Card (3x2 Tiles) */}
        <BentoCard
          eyebrow="TECH ARSENAL"
          showCornerArrow
          delay={0.14}
          onClick={() => onNavigateSection("skills")}
          className="md:col-span-3 lg:col-span-3"
        >
          <h3 className="font-display text-xl font-semibold text-[#F2F4F1]">Stack I Use</h3>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {stackPreview.map((sk, idx) => {
              const Icon = STACK_TILE_ICONS[idx % STACK_TILE_ICONS.length]!;
              return (
                <div
                  key={sk.id}
                  title={sk.name}
                  className="flex flex-col items-center justify-center rounded-xl border border-[#F2F4F1]/12 bg-[#151619] px-2 py-3 text-center transition-colors group-hover:border-[#FFC928]/40"
                >
                  <Icon className="h-4 w-4 text-[#FFC928]" />
                  <span className="mt-1.5 line-clamp-1 font-mono-tech text-[10px] text-[#A4AAB0]">
                    {sk.name.split(" ")[0]}
                  </span>
                </div>
              );
            })}
          </div>
        </BentoCard>

        {/* 6. Featured Research Showcase Card (Wide visual card) */}
        <BentoCard
          eyebrow="RESEARCH // NCEAMBT 2025"
          showCornerArrow
          delay={0.16}
          onClick={() => onNavigateSection("research")}
          className="md:col-span-6 lg:col-span-6"
        >
          <div className="grid h-full grid-cols-1 items-center gap-5 sm:grid-cols-[1.1fr_0.9fr]">
            <div>
              <span className="inline-block rounded-md border border-[#FFC928]/45 bg-[#FFC928]/15 px-2.5 py-0.5 font-mono-tech text-[10px] uppercase tracking-wider text-[#FFC928]">
                PAPER ID: P042 • AICTE SPONSORED
              </span>
              <h3 className="mt-3 font-display text-xl font-semibold leading-snug text-[#F2F4F1]">
                Artificial Intelligence as a Virtual CEO
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#A4AAB0]">
                Three-layer conceptual executive decision architecture &amp; Python simulation
                prototype presented at NCEAMBT 2025, Tumakuru.
              </p>
            </div>
            <div className="aspect-[16/10] overflow-hidden rounded-xl border border-[#F2F4F1]/15 bg-[#151619]">
              {researchThumb ? (
                <img
                  src={researchThumb}
                  alt="Virtual CEO Python prototype output"
                  className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full items-center justify-center font-mono-tech text-xs text-[#A4AAB0]">
                  3-LAYER PROTOTYPE
                </div>
              )}
            </div>
          </div>
        </BentoCard>

        {/* 7. Awards & Recognition Card */}
        <BentoCard
          eyebrow="RECOGNITION"
          accent="gold"
          showCornerArrow
          delay={0.18}
          onClick={() => onNavigateSection("achievements")}
          className="md:col-span-3 lg:col-span-3"
        >
          <div className="flex items-center gap-2 text-[#FFC928]">
            <Award className="h-5 w-5" />
            <span className="font-mono-tech text-xs font-medium uppercase tracking-wider">
              Verified Honors
            </span>
          </div>
          <ul className="mt-4 space-y-2.5">
            {topAwards.map((aw) => (
              <li key={aw.id} className="border-l-2 border-[#FFC928]/70 pl-3">
                <p className="line-clamp-1 font-display text-sm font-medium text-[#F2F4F1]">
                  {aw.title.replace(/^First Place — |^First Rank — /, "")}
                </p>
                <p className="font-mono-tech text-[10px] text-[#A4AAB0]">{aw.dateLabel}</p>
              </li>
            ))}
          </ul>
        </BentoCard>

        {/* 8. Education & Timeline Card */}
        <BentoCard
          eyebrow="ACADEMIC // TIMELINE"
          showCornerArrow
          delay={0.2}
          onClick={() => onNavigateSection("journey")}
          className="md:col-span-3 lg:col-span-3"
        >
          <div className="flex items-center gap-2 text-[#FFC928]">
            <GraduationCap className="h-5 w-5" />
            <span className="font-mono-tech text-xs">2023 — PRESENT</span>
          </div>
          <h3 className="mt-3 font-display text-lg font-semibold leading-snug text-[#F2F4F1]">
            Don Bosco Institute of Technology
          </h3>
          <p className="mt-1 text-xs text-[#A4AAB0]">
            B.E. Artificial Intelligence &amp; Data Science (VTU)
          </p>
          <p className="mt-3 inline-block rounded border border-[#F2F4F1]/15 bg-[#151619] px-2 py-0.5 font-mono-tech text-[10px] text-[#F2F4F1]">
            CGPA 8.5 / 10 (self-reported)
          </p>
        </BentoCard>

        {/* 9. Currently Learning Card (Wide with radiating circuit visual) */}
        <BentoCard
          eyebrow="ACTIVE FOCUS"
          delay={0.22}
          onClick={() => onNavigateSection("skills")}
          className="md:col-span-6 lg:col-span-6"
        >
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div className="max-w-sm">
              <h3 className="font-display text-2xl font-semibold text-[#F2F4F1]">
                Currently, exploring Data Engineering &amp; RAG Systems.
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#A4AAB0]">
                Deepening applied foundations in pipeline engineering, document retrieval, and
                reproducible ML workflows via active coursework and initialized GitHub tracks.
              </p>
            </div>

            {/* Radiating Circuit Node Badge */}
            <div
              aria-hidden="true"
              className="relative flex h-28 w-28 shrink-0 items-center justify-center self-center"
            >
              <div className="tech-grid-pattern absolute inset-0 rounded-full opacity-60 [mask-image:radial-gradient(circle,black_40%,transparent_72%)]" />
              <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-[#FFC928]/60 bg-[#151619] shadow-[0_0_24px_rgba(255,201,40,0.22)]">
                <Database className="h-6 w-6 text-[#FFC928]" />
              </div>
            </div>
          </div>
        </BentoCard>

        {/* 10. Contact CTA Card (Wide — Crisp Cloud Contrast Accent!) */}
        <BentoCard
          eyebrow="SAY HELLO // COLLABORATE"
          showCornerArrow
          delay={0.24}
          onClick={() => onNavigateSection("contact")}
          className="md:col-span-6 lg:col-span-6"
        >
          <div className="flex h-full flex-col justify-between">
            <div>
              <h3 className="font-display text-2xl font-semibold text-[#F2F4F1]">
                Let&apos;s build something meaningful.
              </h3>
              <p className="mt-2.5 max-w-md text-sm leading-relaxed text-[#A4AAB0]">
                Open to AI/ML, Data Engineering, Analytics, and Python developer discussions or
                applied engineering collaborations.
              </p>
            </div>
            <p className="mt-5 font-mono-tech text-xs text-[#FFC928]">
              {profile.email || "[EMAIL ADDRESS]"}
            </p>
          </div>
        </BentoCard>
      </div>
    </section>
  );
}
