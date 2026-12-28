import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Github,
  ShieldAlert,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { isPlaceholderText, mediaUrl } from "@shared/placeholders";
import type { ProjectItem } from "@shared/types";
import { getEnrichedProjectMeta } from "../../lib/projectMetadata.ts";
import { MagneticButton } from "./MagneticButton.tsx";

export function ProjectDetailModal({
  project,
  projects,
  onSelectProject,
  onClose,
}: {
  project: ProjectItem | null;
  projects: ProjectItem[];
  onSelectProject: (project: ProjectItem) => void;
  onClose: () => void;
}) {
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    setSlideIdx(0);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [project, onClose]);

  const currentIdx = project ? projects.findIndex((p) => p.id === project.id) : -1;
  const prevProject =
    currentIdx > 0 ? projects[currentIdx - 1] : projects[projects.length - 1];
  const nextProject =
    currentIdx >= 0 && currentIdx < projects.length - 1
      ? projects[currentIdx + 1]
      : projects[0];

  const meta = project ? getEnrichedProjectMeta(project) : null;

  const mediaSlides = project
    ? [
        ...(project.thumbnailKey
          ? [{ key: project.thumbnailKey, caption: `${project.title} — Primary Visual` }]
          : []),
        ...project.images
          .filter((img) => img.r2Key !== project.thumbnailKey)
          .map((img) => ({ key: img.r2Key, caption: img.caption || project.title })),
      ]
    : [];

  const activeSlide = mediaSlides[slideIdx] ?? mediaSlides[0] ?? null;
  const hasGithub = Boolean(project?.githubUrl) && !isPlaceholderText(project?.githubUrl);
  const hasLive = Boolean(project?.liveUrl) && !isPlaceholderText(project?.liveUrl);

  return (
    <AnimatePresence>
      {project && meta && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={project.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#151619]/90 p-4 backdrop-blur-md sm:p-6"
        >
          <motion.div
            initial={{ y: 24, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 16, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="my-auto max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-[#F2F4F1]/18 bg-[#23252A] p-6 shadow-2xl sm:p-8"
          >
            {/* Top Case-Study Bar */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#F2F4F1]/12 pb-4">
              <MagneticButton
                onClick={onClose}
                strength={0.18}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#F2F4F1]/15 bg-[#151619] px-3.5 py-2 text-xs font-medium text-[#F2F4F1] transition-colors hover:border-[#FFC928] hover:text-[#FFC928]"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Projects
              </MagneticButton>

              <div className="flex items-center gap-2">
                {projects.length > 1 && prevProject && nextProject && (
                  <>
                    <MagneticButton
                      onClick={() => onSelectProject(prevProject)}
                      ariaLabel="Previous project case study"
                      strength={0.2}
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#F2F4F1]/15 bg-[#151619] text-[#F2F4F1] hover:border-[#FFC928] hover:text-[#FFC928]"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </MagneticButton>
                    <span className="font-mono-tech text-xs text-[#A4AAB0]">
                      {currentIdx + 1} / {projects.length}
                    </span>
                    <MagneticButton
                      onClick={() => onSelectProject(nextProject)}
                      ariaLabel="Next project case study"
                      strength={0.2}
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#F2F4F1]/15 bg-[#151619] text-[#F2F4F1] hover:border-[#FFC928] hover:text-[#FFC928]"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </MagneticButton>
                  </>
                )}

                <MagneticButton
                  onClick={onClose}
                  ariaLabel="Close case study"
                  strength={0.2}
                  className="ml-2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#F2F4F1]/15 bg-[#151619] text-[#A4AAB0] hover:border-[#FFC928] hover:text-[#F2F4F1]"
                >
                  <X className="h-4 w-4" />
                </MagneticButton>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-md border border-[#F2F4F1]/20 bg-[#151619] px-2.5 py-0.5 font-mono-tech text-[10px] uppercase tracking-wider text-[#F2F4F1]">
                {meta.category}
              </span>
              <span className="rounded-md border border-[#FFC928]/60 bg-[#FFC928]/15 px-2.5 py-0.5 font-mono-tech text-[10px] uppercase tracking-wider text-[#FFC928]">
                {meta.evidenceStatus}
              </span>
            </div>

            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F2F4F1] sm:text-4xl">
              {project.title}
            </h2>

            <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[1.05fr_0.95fr]">
              <div className="space-y-4">
                <div className="overflow-hidden rounded-xl border border-[#F2F4F1]/15 bg-[#151619]">
                  {activeSlide && mediaUrl(activeSlide.key) ? (
                    <div className="aspect-[16/10] w-full overflow-hidden">
                      <img
                        src={mediaUrl(activeSlide.key)!}
                        alt={activeSlide.caption}
                        className="h-full w-full bg-[#F2F4F1] object-contain"
                      />
                    </div>
                  ) : (
                    <div className="tech-dot-matrix flex aspect-[16/10] w-full flex-col items-center justify-center p-6 text-center">
                      <p className="font-mono-tech text-xs text-[#A4AAB0]">
                        No verified screenshot uploaded yet
                      </p>
                      <p className="mt-1 text-xs text-[#A4AAB0]/80">
                        Screenshots appear strictly from uploaded project files or Admin CMS edits.
                      </p>
                    </div>
                  )}

                  {activeSlide && (
                    <div className="flex items-center justify-between border-t border-[#F2F4F1]/12 bg-[#1C1D20] px-4 py-2.5">
                      <span className="truncate font-mono-tech text-[11px] text-[#A4AAB0]">
                        {activeSlide.caption}
                      </span>
                      {mediaSlides.length > 1 && (
                        <div className="flex items-center gap-1.5">
                          {mediaSlides.map((_, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setSlideIdx(idx)}
                              aria-label={`Select visual ${idx + 1}`}
                              className={`h-2 rounded-full transition-all ${
                                idx === slideIdx ? "w-5 bg-[#FFC928]" : "w-2 bg-[#F2F4F1]/25"
                              }`}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {meta.architectureVersions && (
                  <div className="rounded-xl border border-[#F2F4F1]/12 bg-[#151619] p-5">
                    <p className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#FFC928]">
                      Architecture Record Reconciliation
                    </p>
                    <div className="mt-3 space-y-3">
                      {meta.architectureVersions.map((ver) => (
                        <div
                          key={ver.source}
                          className="rounded-lg border border-[#F2F4F1]/10 bg-[#23252A] p-3.5"
                        >
                          <p className="font-display text-xs font-semibold text-[#F2F4F1]">
                            {ver.source}
                          </p>
                          <p className="mt-1 font-mono-tech text-[11px] text-[#FFC928]">
                            {ver.stack}
                          </p>
                          <p className="mt-1 text-xs text-[#A4AAB0]">{ver.note}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-5">
                <div>
                  <h3 className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#A4AAB0]">
                    Problem Being Addressed
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#F2F4F1]/90">
                    {meta.problem}
                  </p>
                </div>

                <div>
                  <h3 className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#A4AAB0]">
                    Personal Contribution &amp; Overview
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#A4AAB0]">
                    {meta.contribution}
                  </p>
                </div>

                {meta.features.length > 0 && (
                  <div>
                    <h3 className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#A4AAB0]">
                      Documented Features
                    </h3>
                    <ul className="mt-2 space-y-1.5">
                      {meta.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2 text-xs text-[#F2F4F1]/90">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FFC928]" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div>
                  <h3 className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#A4AAB0]">
                    Evidence-Backed Technology Stack
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {project.technologies.map((t) => (
                      <span
                        key={t}
                        className="rounded-md border border-[#F2F4F1]/12 bg-[#151619] px-2.5 py-1 font-mono-tech text-xs text-[#F2F4F1]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                {meta.collaborationNote && (
                  <div className="rounded-xl border border-[#F2F4F1]/20 bg-[#151619] p-4 text-xs leading-relaxed text-[#F2F4F1]">
                    <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#FFC928]">
                      Institutional Discussion Note:
                    </span>
                    <p className="mt-1 text-[#A4AAB0]">{meta.collaborationNote}</p>
                  </div>
                )}

                <div className="rounded-xl border border-[#FFC928]/35 bg-[#FFC928]/10 p-4 text-xs leading-relaxed text-[#F2F4F1]">
                  <span className="flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-wider text-[#FFC928]">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Limitations &amp; Implementation Status
                  </span>
                  <p className="mt-1 text-[#F2F4F1]/80">{meta.limitations}</p>
                </div>

                <div className="flex flex-wrap gap-3 border-t border-[#F2F4F1]/12 pt-4">
                  {hasGithub && (
                    <MagneticButton
                      href={project.githubUrl}
                      strength={0.2}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#FFC928] px-4 py-2.5 font-display text-xs font-bold text-[#1C1D20] transition-colors hover:bg-[#F2F4F1]"
                    >
                      <Github className="h-4 w-4" />
                      Inspect Repository
                    </MagneticButton>
                  )}
                  {hasLive && (
                    <MagneticButton
                      href={project.liveUrl}
                      strength={0.2}
                      className="inline-flex items-center gap-2 rounded-xl border border-[#FFC928] bg-[#151619] px-4 py-2.5 font-display text-xs font-semibold text-[#FFC928]"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Open Live Deployment
                    </MagneticButton>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
