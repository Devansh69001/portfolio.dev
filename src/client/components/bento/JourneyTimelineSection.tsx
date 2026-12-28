import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import type { ExperienceItem } from "@shared/types";
import { CHRONOLOGICAL_JOURNEY_MILESTONES } from "../../lib/projectMetadata.ts";

function kindStyle(kind: string) {
  switch (kind) {
    case "Project":
      return "border-[#FFC928]/55 bg-[#FFC928]/15 text-[#FFC928]";
    case "Research":
      return "border-[#F2F4F1]/30 bg-[#F2F4F1]/10 text-[#F2F4F1]";
    case "Competition":
      return "border-[#FFC928]/40 bg-[#151619] text-[#F2F4F1]";
    case "Academic":
      return "border-[#F2F4F1]/25 bg-[#151619] text-[#F2F4F1]";
    default:
      return "border-[#F2F4F1]/15 bg-[#151619] text-[#A4AAB0]";
  }
}

export function JourneyTimelineSection({ experiences }: { experiences: ExperienceItem[] }) {
  const reduced = useReducedMotion();
  const spineContainerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: spineContainerRef,
    offset: ["start 80%", "end 65%"],
  });

  const spineScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section
      id="journey"
      aria-label="Education and Engineering Journey"
      className="mx-auto max-w-7xl border-t border-[#F2F4F1]/12 px-4 py-16 sm:px-8 sm:py-24"
    >
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#FFC928]">
            06 // CHRONOLOGY &amp; FOUNDATION
          </span>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#F2F4F1] sm:text-4xl">
            Education &amp; Engineering Journey
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#A4AAB0]">
            Dated academic, project, competition, research, and certification milestones backed by
            uploaded certificates and profile records.
          </p>
        </div>
      </div>

      {experiences.length > 0 && (
        <div className="mb-12 grid grid-cols-1 gap-4 md:grid-cols-2">
          {experiences.map((exp) => (
            <div key={exp.id} className="bento-card rounded-2xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[#F2F4F1]">
                  {exp.organisation}
                </span>
                <span className="rounded border border-[#FFC928]/45 bg-[#151619] px-2.5 py-0.5 font-mono-tech text-[11px] text-[#FFC928]">
                  {exp.startDate} — {exp.endDate}
                </span>
              </div>
              <h3 className="mt-2.5 font-display text-xl font-semibold text-[#F2F4F1]">
                {exp.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#A4AAB0]">{exp.description}</p>
            </div>
          ))}
        </div>
      )}

      {/* Vertical Progressive Timeline with Animated Spine */}
      <div ref={spineContainerRef} className="relative pl-8 sm:pl-12">
        <div
          aria-hidden="true"
          className="absolute bottom-2 left-3 top-2 w-[2px] bg-[#F2F4F1]/15 sm:left-5"
        />
        <motion.div
          aria-hidden="true"
          style={reduced ? undefined : { scaleY: spineScaleY }}
          className="absolute bottom-2 left-3 top-2 w-[2px] origin-top bg-gradient-to-b from-[#FFC928] via-[#F2F4F1] to-[#FFC928] sm:left-5"
        />

        <div className="space-y-6">
          {CHRONOLOGICAL_JOURNEY_MILESTONES.map((step, idx) => (
            <motion.article
              key={step.id}
              initial={reduced ? false : { opacity: 0.45, x: -10 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.45, delay: Math.min(idx * 0.04, 0.2) }}
              className="bento-card relative rounded-2xl p-5 sm:p-6"
            >
              <motion.span
                aria-hidden="true"
                initial={reduced ? false : { scale: 0.85, opacity: 0.7 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.3 }}
                className="absolute -left-[27px] top-6 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#FFC928] bg-[#1C1D20] shadow-[0_0_14px_rgba(255,201,40,0.45)] sm:-left-[35px]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#F2F4F1]" />
              </motion.span>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono-tech text-xs font-medium text-[#FFC928]">
                    {step.dateLabel}
                  </span>
                  <span
                    className={`rounded-md border px-2 py-0.5 font-mono-tech text-[10px] uppercase tracking-wider ${kindStyle(
                      step.kind,
                    )}`}
                  >
                    {step.kind}
                  </span>
                </div>

                <span className="font-mono-tech text-[11px] text-[#A4AAB0]">
                  {step.evidenceNote}
                </span>
              </div>

              <h3 className="mt-2.5 font-display text-lg font-semibold text-[#F2F4F1]">
                {step.title}
              </h3>
              <p className="font-mono-tech text-xs text-[#F2F4F1]/80">{step.organisation}</p>
              <p className="mt-2 text-sm leading-relaxed text-[#A4AAB0]">{step.summary}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
