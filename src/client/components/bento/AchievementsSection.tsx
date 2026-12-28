import { motion, useReducedMotion } from "framer-motion";
import { Award, ChevronLeft, ChevronRight, FileText, Users } from "lucide-react";
import { useRef, useState } from "react";
import { mediaUrl, thumbUrl } from "@shared/placeholders";
import type { AchievementItem } from "@shared/types";
import { Lightbox } from "./Lightbox.tsx";
import { MagneticButton } from "./MagneticButton.tsx";

type AchievementKind = "All" | "Awards" | "Research Presentation" | "Participation";

function classifyAchievement(item: AchievementItem): Exclude<AchievementKind, "All"> {
  const txt = `${item.title} ${item.description}`.toLowerCase();
  if (/first place|first rank|1st place|1st rank|winner|award/.test(txt)) {
    return "Awards";
  }
  if (/paper|nceambt/.test(txt)) {
    return "Research Presentation";
  }
  return "Participation";
}

function badgeMeta(kind: Exclude<AchievementKind, "All">) {
  if (kind === "Awards") {
    return {
      label: "Award",
      className: "border-[#FFC928]/60 bg-[#FFC928]/15 text-[#FFC928]",
      Icon: Award,
    };
  }
  if (kind === "Research Presentation") {
    return {
      label: "Research",
      className: "border-[#F2F4F1]/30 bg-[#F2F4F1]/10 text-[#F2F4F1]",
      Icon: FileText,
    };
  }
  return {
    label: "Participation",
    className: "border-[#F2F4F1]/15 bg-[#151619] text-[#A4AAB0]",
    Icon: Users,
  };
}

export function AchievementsSection({ achievements }: { achievements: AchievementItem[] }) {
  const reduced = useReducedMotion();
  const railRef = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<AchievementKind>("All");

  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const photos = achievements.flatMap((a) => {
    const src = mediaUrl(a.supportingImageKey);
    return src ? [{ id: a.id, src, alt: a.title, caption: a.title }] : [];
  });

  const items = achievements.map((a) => ({
    item: a,
    kind: classifyAchievement(a),
  }));

  const visible = filter === "All" ? items : items.filter((entry) => entry.kind === filter);

  const nudgeRail = (dir: -1 | 1) => {
    railRef.current?.scrollBy({ left: dir * 360, behavior: "smooth" });
  };

  return (
    <section
      id="achievements"
      aria-label="Awards and achievements"
      className="mx-auto max-w-7xl border-t border-[#F2F4F1]/12 px-4 py-16 sm:px-8 sm:py-24"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
        <div>
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#FFC928]">
            05 // ACHIEVEMENTS
          </span>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#F2F4F1] sm:text-4xl">
            Awards &amp; Achievements
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#A4AAB0]">
            Awards, research presentations and participation, each with its certificate or photo.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(["All", "Awards", "Research Presentation", "Participation"] as AchievementKind[]).map(
              (tab) => (
                <MagneticButton
                  key={tab}
                  onClick={() => setFilter(tab)}
                  strength={0.14}
                  className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                    filter === tab
                      ? "border-[#FFC928] bg-[#FFC928] font-semibold text-[#1C1D20]"
                      : "border-[#F2F4F1]/15 bg-[#23252A] text-[#A4AAB0] hover:border-[#FFC928]/60 hover:text-[#F2F4F1]"
                  }`}
                >
                  {tab}
                </MagneticButton>
              ),
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <MagneticButton
              onClick={() => nudgeRail(-1)}
              ariaLabel="Scroll achievements left"
              strength={0.18}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#F2F4F1]/15 bg-[#23252A] text-[#F2F4F1] hover:border-[#FFC928] hover:text-[#FFC928]"
            >
              <ChevronLeft className="h-4 w-4" />
            </MagneticButton>
            <MagneticButton
              onClick={() => nudgeRail(1)}
              ariaLabel="Scroll achievements right"
              strength={0.18}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#F2F4F1]/15 bg-[#23252A] text-[#F2F4F1] hover:border-[#FFC928] hover:text-[#FFC928]"
            >
              <ChevronRight className="h-4 w-4" />
            </MagneticButton>
          </div>
        </div>
      </div>

      {/* Horizontal Animated Achievement Timeline Rail */}
      <div className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-5 h-[1px] bg-gradient-to-r from-[#FFC928]/50 via-[#F2F4F1]/30 to-transparent"
        />

        <div
          ref={railRef}
          className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 pt-2"
        >
          {visible.map(({ item, kind }, idx) => {
            const meta = badgeMeta(kind);
            const Icon = meta.Icon;

            return (
              <motion.article
                key={item.id}
                initial={reduced ? false : { opacity: 0.45, x: 14 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.45, delay: Math.min(idx * 0.06, 0.24) }}
                className={`bento-card flex w-[310px] shrink-0 snap-start flex-col justify-between rounded-2xl p-5 sm:w-[355px] ${
                  kind === "Awards" ? "bento-card-gold" : ""
                }`}
              >
                <div>
                  {thumbUrl(item.supportingImageKey) && (
                    <button
                      type="button"
                      aria-label={`View image: ${item.title}`}
                      onClick={() => setOpenIndex(photos.findIndex((p) => p.id === item.id))}
                      className="mb-4 flex h-44 w-full cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-[#F2F4F1]/12 bg-[#151619] transition-colors hover:border-[#FFC928]"
                    >
                      <img
                        src={thumbUrl(item.supportingImageKey)!}
                        alt=""
                        loading="lazy"
                        className="max-h-full max-w-full object-contain"
                      />
                    </button>
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono-tech text-[10px] uppercase tracking-wider ${meta.className}`}
                    >
                      <Icon className="h-3 w-3" />
                      {meta.label}
                    </span>
                    <span className="font-mono-tech text-[11px] text-[#A4AAB0]">
                      {item.dateLabel}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-lg font-semibold leading-snug text-[#F2F4F1]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#A4AAB0]">
                    {item.description}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {openIndex !== null && photos[openIndex] && (
        <Lightbox
          images={photos}
          index={openIndex}
          onChange={setOpenIndex}
          onClose={() => setOpenIndex(null)}
        />
      )}
    </section>
  );
}
