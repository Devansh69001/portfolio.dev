import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ExternalLink, FolderGit2, Github, Images } from "lucide-react";
import { type MouseEvent, useMemo, useState } from "react";
import { isPlaceholderText, thumbUrl } from "@shared/placeholders";
import type { ProjectItem } from "@shared/types";
import { getEnrichedProjectMeta, type ProjectCategory } from "../../lib/projectMetadata.ts";
import { EARLIER_PROJECT, getTrack } from "../../narration/tracks.ts";
import { ListenButton } from "../narration/ListenButton.tsx";
import { MagneticButton } from "./MagneticButton.tsx";
import { projectGallery } from "./ProjectDetailModal.tsx";

const CATEGORIES: ProjectCategory[] = [
  "All",
  "AI / Machine Learning",
  "Data & Analytics",
  "Software Development",
  "IoT & Prototyping",
];

function toneClasses(tone: "teal" | "gold" | "neutral") {
  if (tone === "gold") {
    return "border-[#FFC928]/60 bg-[#FFC928]/15 text-[#FFC928]";
  }
  if (tone === "teal") {
    return "border-[#F2F4F1]/30 bg-[#F2F4F1]/10 text-[#F2F4F1]";
  }
  return "border-[#F2F4F1]/15 bg-[#151619] text-[#A4AAB0]";
}

export function ProjectsSection({
  projects,
  onSelectProject,
}: {
  projects: ProjectItem[];
  onSelectProject: (project: ProjectItem) => void;
}) {
  const reduced = useReducedMotion();
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>("All");
  const earlierTrack = getTrack(EARLIER_PROJECT, "overview");

  const enriched = useMemo(
    () => projects.map((project) => ({ project, meta: getEnrichedProjectMeta(project) })),
    [projects],
  );

  const filtered = useMemo(
    () =>
      selectedCategory === "All"
        ? enriched
        : enriched.filter((entry) => entry.meta.category === selectedCategory),
    [enriched, selectedCategory],
  );

  const handleCardPointer = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <section
      id="projects"
      aria-label="Projects and Case Studies"
      className="mx-auto max-w-7xl border-t border-[#F2F4F1]/12 px-4 py-16 sm:px-8 sm:py-24"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
        <div>
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#FFC928]">
            03 // PROJECTS
          </span>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#F2F4F1] sm:text-4xl">
            Projects
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#A4AAB0]">
            Open a project for its problem, design, screenshots, results and current limits.
          </p>
        </div>

        {/* Category Filter Bar */}
        <div
          role="group"
          aria-label="Filter projects by field"
          className="flex flex-wrap gap-2"
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <MagneticButton
                key={category}
                onClick={() => setSelectedCategory(category)}
                strength={0.14}
                className={`cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-medium transition-all ${
                  active
                    ? "border-[#FFC928] bg-[#FFC928] font-semibold text-[#1C1D20]"
                    : "border-[#F2F4F1]/15 bg-[#23252A] text-[#A4AAB0] hover:border-[#FFC928]/60 hover:text-[#F2F4F1]"
                }`}
              >
                {category}
              </MagneticButton>
            );
          })}
        </div>
      </div>

      {/* Modular Asymmetric Projects Bento Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-6 lg:grid-cols-12">
        {filtered.map(({ project, meta }, index) => {
          const imageCount = projectGallery(project).length;
          const thumbSrc = thumbUrl(project.thumbnailKey);
          const narration = getTrack(project.slug, "overview");
          const hasGithub = Boolean(project.githubUrl) && !isPlaceholderText(project.githubUrl);
          const hasLive = Boolean(project.liveUrl) && !isPlaceholderText(project.liveUrl);

          const colSpan =
            index === 0
              ? "md:col-span-6 lg:col-span-7"
              : index === 1
                ? "md:col-span-6 lg:col-span-5"
                : "md:col-span-3 lg:col-span-6";

          return (
            <motion.article
              key={project.id}
              layout
              onMouseMove={handleCardPointer}
              initial={reduced ? false : { opacity: 0.45, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.5, delay: Math.min(index * 0.06, 0.25) }}
              whileHover={reduced ? undefined : { y: -4 }}
              className={`bento-card bento-card-gold group flex flex-col justify-between overflow-hidden rounded-2xl p-6 ${colSpan}`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono-tech text-xs font-semibold text-[#FFC928] transition-transform duration-300 group-hover:translate-x-0.5">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[#A4AAB0]">
                      {meta.category}
                    </span>
                  </div>
                  <span
                    className={`rounded-md border px-2.5 py-0.5 text-xs ${toneClasses(
                      meta.statusTone,
                    )}`}
                  >
                    {meta.statusLabel}
                  </span>
                </div>

                                <button
                  type="button"
                  aria-label={`Open project: ${project.title}`}
                  onClick={() => onSelectProject(project)}
                  className="relative mt-4 block w-full cursor-pointer overflow-hidden rounded-xl border border-[#F2F4F1]/12 bg-[#151619] text-left"
                >
                  {thumbSrc ? (
                    <div className="aspect-[16/9] w-full overflow-hidden">
                      <img
                        src={thumbSrc}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  ) : (
                    <div className="tech-dot-matrix flex aspect-[16/8] w-full flex-col justify-between p-5">
                      <div className="flex items-center justify-between font-mono-tech text-[10px] text-[#A4AAB0]">
                        <span className="flex items-center gap-1.5">
                          <FolderGit2 className="h-3.5 w-3.5 text-[#FFC928]" />
                          {project.slug}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {project.technologies.slice(0, 5).map((t) => (
                          <span
                            key={t}
                            className="rounded border border-[#F2F4F1]/12 bg-[#23252A] px-2 py-0.5 font-mono-tech text-[10px] text-[#F2F4F1]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {imageCount > 1 && (
                    <span className="absolute bottom-2 right-2 flex items-center gap-1.5 rounded-md bg-[#151619]/85 px-2 py-1 text-xs text-[#F2F4F1]">
                      <Images className="h-3.5 w-3.5" />
                      {imageCount} images
                    </span>
                  )}
                </button>

                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() => onSelectProject(project)}
                    className="cursor-pointer text-left"
                  >
                    <h3 className="font-display text-2xl font-bold tracking-tight text-[#F2F4F1] transition-colors group-hover:text-[#FFC928]">
                      {project.title}
                    </h3>
                  </button>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#A4AAB0]">
                    {project.description}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.technologies.slice(0, 6).map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-[#F2F4F1]/12 bg-[#151619] px-2.5 py-1 font-mono-tech text-[11px] text-[#A4AAB0]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 border-t border-[#F2F4F1]/12 pt-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {narration && (
                      <ListenButton
                        track={narration}
                        title={project.title}
                        className="rounded-lg border border-[#FFC928]/50 bg-[#FFC928]/10 px-3 py-1.5 text-xs font-medium text-[#FFC928] hover:bg-[#FFC928] hover:text-[#1C1D20]"
                      />
                    )}
                    {hasGithub && (
                      <MagneticButton
                        href={project.githubUrl}
                        strength={0.16}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#F2F4F1]/15 bg-[#151619] px-3 py-1.5 text-xs font-medium text-[#F2F4F1] transition-colors hover:border-[#FFC928]"
                      >
                        <Github className="h-3.5 w-3.5" />
                        Code
                      </MagneticButton>
                    )}
                    {hasLive && (
                      <MagneticButton
                        href={project.liveUrl}
                        strength={0.16}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#FFC928]/60 bg-[#FFC928]/15 px-3 py-1.5 text-xs font-medium text-[#FFC928] transition-colors hover:bg-[#FFC928] hover:text-[#1C1D20]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Live site
                      </MagneticButton>
                    )}
                  </div>

                  <MagneticButton
                    onClick={() => onSelectProject(project)}
                    strength={0.18}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#F2F4F1]/15 bg-[#151619] px-3.5 py-1.5 font-mono-tech text-xs font-medium text-[#F2F4F1] transition-colors hover:border-[#FFC928] hover:bg-[#FFC928] hover:text-[#1C1D20]"
                  >
                    Details
                    <ArrowUpRight className="h-4 w-4" />
                  </MagneticButton>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>

      {selectedCategory === "All" && (
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[#A4AAB0]">
          <p>
            <strong className="font-semibold text-[#F2F4F1]">Earlier work:</strong> Kisan Sewa, a
            Telegram bot for farmers. Its code has not been published.
          </p>
          {earlierTrack && (
            <ListenButton
              track={earlierTrack}
              title="Kisan Sewa"
              className="min-h-9 rounded-md text-xs font-medium text-[#FFC928] hover:text-[#F2F4F1]"
            />
          )}
        </div>
      )}
    </section>
  );
}
