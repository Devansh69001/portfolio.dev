import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Github,
  Info,
  Maximize2,
  X,
} from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { isPlaceholderText, mediaUrl, thumbUrl } from "@shared/placeholders";
import type { ProjectItem } from "@shared/types";
import { useModalDialog } from "../../hooks/useModalDialog.ts";
import { getEnrichedProjectMeta } from "../../lib/projectMetadata.ts";
import { getTracks } from "../../narration/tracks.ts";
import { NarrationPlayer } from "../narration/NarrationPlayer.tsx";
import { Lightbox, type LightboxImage } from "./Lightbox.tsx";
import { MagneticButton } from "./MagneticButton.tsx";

const ICON_BUTTON =
  "flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-[#F2F4F1]/15 bg-[#151619] text-[#F2F4F1] hover:border-[#FFC928] hover:text-[#FFC928]";

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="font-display text-sm font-semibold text-[#FFC928]">{title}</h3>
      <div className="mt-1.5 text-sm leading-relaxed text-[#F2F4F1]/90">{children}</div>
    </div>
  );
}

function CheckList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-1.5">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2">
          <CheckCircle2 className="mt-1 h-3.5 w-3.5 shrink-0 text-[#FFC928]" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** Screenshots of a project: the thumbnail first, unless it is already in the gallery. */
export function projectGallery(project: ProjectItem): LightboxImage[] {
  const entries = project.images.map((img) => ({
    key: img.r2Key,
    caption: img.caption || project.title,
  }));
  if (project.thumbnailKey && !entries.some((e) => e.key === project.thumbnailKey)) {
    entries.unshift({ key: project.thumbnailKey, caption: project.title });
  }
  return entries.flatMap(({ key, caption }) => {
    const src = mediaUrl(key);
    return src ? [{ src, caption, alt: `${project.title}: ${caption}` }] : [];
  });
}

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
  const ref = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [slideIdx, setSlideIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  useModalDialog(ref, Boolean(project), onClose);

  useEffect(() => {
    setSlideIdx(0);
    setLightboxOpen(false);
    panelRef.current?.scrollTo({ top: 0 });
  }, [project?.id]);

  const currentIdx = project ? projects.findIndex((p) => p.id === project.id) : -1;
  const step = (delta: number) =>
    projects[(currentIdx + delta + projects.length) % projects.length];
  const prevProject = step(-1);
  const nextProject = step(1);

  const meta = project ? getEnrichedProjectMeta(project) : null;
  const slides = project ? projectGallery(project) : [];
  const narration = project ? getTracks(project.slug) : [];
  const activeSlide = slides[slideIdx] ?? slides[0] ?? null;
  const hasGithub = Boolean(project?.githubUrl) && !isPlaceholderText(project?.githubUrl);
  const hasLive = Boolean(project?.liveUrl) && !isPlaceholderText(project?.liveUrl);

  return (
    <AnimatePresence>
      {project && meta && (
        <motion.div
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-label={project.title}
          tabIndex={-1}
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#151619]/90 p-3 outline-none backdrop-blur-md sm:p-6"
        >
          <motion.div
            ref={panelRef}
            initial={{ y: 24, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 16, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[94vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-[#F2F4F1]/18 bg-[#23252A] p-4 shadow-2xl sm:p-8"
          >
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#F2F4F1]/12 pb-4">
              <MagneticButton
                onClick={onClose}
                strength={0.18}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-[#F2F4F1]/15 bg-[#151619] px-3.5 py-2 text-xs font-medium text-[#F2F4F1] transition-colors hover:border-[#FFC928] hover:text-[#FFC928]"
              >
                <ArrowLeft className="h-4 w-4" />
                All projects
              </MagneticButton>

              <div className="flex items-center gap-2">
                {projects.length > 1 && currentIdx >= 0 && prevProject && nextProject && (
                  <>
                    <button
                      type="button"
                      onClick={() => onSelectProject(prevProject)}
                      aria-label={`Previous project: ${prevProject.title}`}
                      className={ICON_BUTTON}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <span className="font-mono-tech text-xs text-[#A4AAB0]">
                      {currentIdx + 1} / {projects.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectProject(nextProject)}
                      aria-label={`Next project: ${nextProject.title}`}
                      className={ICON_BUTTON}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </>
                )}
                <button type="button" onClick={onClose} aria-label="Close project" className={ICON_BUTTON}>
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-md border border-[#FFC928]/60 bg-[#FFC928]/15 px-2.5 py-1 text-[#FFC928]">
                {meta.statusLabel}
              </span>
              {[meta.category, meta.workType, meta.period].filter(Boolean).map((label) => (
                <span
                  key={label}
                  className="rounded-md border border-[#F2F4F1]/20 bg-[#151619] px-2.5 py-1 text-[#F2F4F1]"
                >
                  {label}
                </span>
              ))}
            </div>

            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#F2F4F1] sm:text-4xl">
              {project.title}
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#A4AAB0] sm:text-base">
              {project.description}
            </p>

            {narration.length > 0 && (
              <section
                aria-label="Narrated explanation"
                className="mt-6 rounded-xl border border-[#F2F4F1]/15 bg-[#1C1D20] p-4 sm:p-6"
              >
                <NarrationPlayer
                  key={project.id}
                  tracks={narration}
                  title={project.title}
                  playLabel="Listen to Project Explanation"
                />
                <p className="mt-3 text-xs text-[#A4AAB0]">Read by an AI narrator.</p>
              </section>
            )}

            <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[1.05fr_0.95fr]">
              <div className="min-w-0 space-y-6">
                {activeSlide && (
                  <figure className="overflow-hidden rounded-xl border border-[#F2F4F1]/15 bg-[#151619]">
                    <button
                      type="button"
                      onClick={() => setLightboxOpen(true)}
                      aria-label={`View full size: ${activeSlide.caption}`}
                      className="group relative block aspect-[16/10] w-full cursor-zoom-in"
                    >
                      <img
                        src={activeSlide.src}
                        alt={activeSlide.alt}
                        className="h-full w-full object-contain"
                      />
                      <span className="absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-lg bg-[#151619]/85 text-[#F2F4F1]">
                        <Maximize2 className="h-4 w-4" />
                      </span>
                    </button>
                    <figcaption className="border-t border-[#F2F4F1]/12 bg-[#1C1D20] px-4 py-2.5 text-xs leading-relaxed text-[#A4AAB0]">
                      {activeSlide.caption}
                    </figcaption>
                  </figure>
                )}

                {slides.length > 1 && (
                  <div className="flex flex-wrap gap-2">
                    {slides.map((slide, idx) => (
                      <button
                        key={slide.src}
                        type="button"
                        onClick={() => setSlideIdx(idx)}
                        aria-label={`Show image ${idx + 1}: ${slide.caption}`}
                        aria-pressed={slide === activeSlide}
                        className={`h-14 w-20 cursor-pointer overflow-hidden rounded-lg border-2 ${
                          slide === activeSlide ? "border-[#FFC928]" : "border-[#F2F4F1]/15"
                        }`}
                      >
                        <img
                          src={thumbUrl(slide.src.startsWith("/media/") ? null : slide.src) ?? slide.src}
                          alt=""
                          className="h-full w-full object-cover object-top"
                        />
                      </button>
                    ))}
                  </div>
                )}

                {meta.architecture.length > 0 && (
                  <div className="rounded-xl border border-[#F2F4F1]/12 bg-[#151619] p-5">
                    <h3 className="font-display text-sm font-semibold text-[#FFC928]">
                      How it fits together
                    </h3>
                    <ol className="mt-3 space-y-2">
                      {meta.architecture.map((stage, idx) => (
                        <li key={stage} className="flex items-start gap-3 text-sm text-[#F2F4F1]/90">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#FFC928]/60 font-mono-tech text-[10px] text-[#FFC928]">
                            {idx + 1}
                          </span>
                          {stage}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>

              <div className="space-y-5">
                {meta.problem !== project.description && <Block title="Problem">{meta.problem}</Block>}
                {meta.objective && <Block title="Objective">{meta.objective}</Block>}
                {meta.features.length > 0 && (
                  <Block title="What it does">
                    <CheckList items={meta.features} />
                  </Block>
                )}
                {meta.results.length > 0 && (
                  <Block title="Results">
                    <CheckList items={meta.results} />
                  </Block>
                )}
                {meta.contribution && <Block title="My role">{meta.contribution}</Block>}
                {project.technologies.length > 0 && (
                  <Block title="Built with">
                    <div className="flex flex-wrap gap-1.5">
                      {project.technologies.map((t) => (
                        <span
                          key={t}
                          className="rounded-md border border-[#F2F4F1]/12 bg-[#151619] px-2.5 py-1 font-mono-tech text-xs text-[#F2F4F1]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </Block>
                )}
                {meta.limitations && (
                  <div className="rounded-xl border border-[#FFC928]/35 bg-[#FFC928]/10 p-4 text-sm leading-relaxed text-[#F2F4F1]/90">
                    <h3 className="flex items-center gap-1.5 font-display font-semibold text-[#FFC928]">
                      <Info className="h-4 w-4" />
                      Status and limits
                    </h3>
                    <p className="mt-1">{meta.limitations}</p>
                  </div>
                )}

                {(hasGithub || hasLive) && (
                  <div className="flex flex-wrap gap-3 border-t border-[#F2F4F1]/12 pt-4">
                    {hasGithub && (
                      <MagneticButton
                        href={project.githubUrl}
                        strength={0.2}
                        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#FFC928] px-4 py-2.5 font-display text-xs font-bold text-[#1C1D20] transition-colors hover:bg-[#F2F4F1]"
                      >
                        <Github className="h-4 w-4" />
                        View code on GitHub
                      </MagneticButton>
                    )}
                    {hasLive && (
                      <MagneticButton
                        href={project.liveUrl}
                        strength={0.2}
                        className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#FFC928] bg-[#151619] px-4 py-2.5 font-display text-xs font-semibold text-[#FFC928]"
                      >
                        <ExternalLink className="h-4 w-4" />
                        Open live site
                      </MagneticButton>
                    )}
                  </div>
                )}
              </div>
            </div>
          </motion.div>

          {lightboxOpen && slides.length > 0 && (
            <div onClick={(e) => e.stopPropagation()}>
              <Lightbox
                images={slides}
                index={slideIdx}
                onChange={setSlideIdx}
                onClose={() => setLightboxOpen(false)}
              />
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
