import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, BookOpen, Code2, Cpu, Database, Globe, Layers } from "lucide-react";
import { useMemo, useState } from "react";
import type { SkillItem } from "@shared/types";
import {
  groupSkillDomain,
  SKILL_GROUP_ORDER,
  type SkillGroupName,
} from "../../lib/projectMetadata.ts";
import { MagneticButton } from "./MagneticButton.tsx";

type SkillTrackFilter =
  | "All"
  | "Built with Projects"
  | "Coursework & Training"
  | "Currently Learning";

const GROUP_ICONS: Record<SkillGroupName, typeof Code2> = {
  "Programming & Development": Code2,
  "AI & Machine Learning": BookOpen,
  "Data & Analytics": Database,
  "Web Development": Layers,
  "Cloud & Tools": Globe,
  "IoT & Prototyping": Cpu,
};

function trackBadgeClass(track: SkillTrackFilter) {
  if (track === "Built with Projects") {
    return "border-[#FFC928]/60 bg-[#FFC928]/15 text-[#FFC928]";
  }
  if (track === "Currently Learning") {
    return "border-[#F2F4F1]/35 bg-[#F2F4F1]/10 text-[#F2F4F1]";
  }
  return "border-[#F2F4F1]/15 bg-[#151619] text-[#A4AAB0]";
}

export function SkillsGridSection({
  skills,
  onNavigateSection,
}: {
  skills: SkillItem[];
  onNavigateSection: (id: string) => void;
}) {
  const reduced = useReducedMotion();
  const [trackFilter, setTrackFilter] = useState<SkillTrackFilter>("All");

  const grouped = useMemo(() => {
    const map = new Map<
      SkillGroupName,
      Array<{
        skill: SkillItem;
        track: Exclude<SkillTrackFilter, "All">;
        targetHref: string;
      }>
    >();

    for (const g of SKILL_GROUP_ORDER) map.set(g, []);

    for (const skill of skills) {
      const meta = groupSkillDomain(skill);
      if (trackFilter !== "All" && meta.track !== trackFilter) continue;
      map.get(meta.group)?.push({ skill, track: meta.track, targetHref: meta.targetHref });
    }

    return Array.from(map.entries()).filter(([, items]) => items.length > 0);
  }, [skills, trackFilter]);

  return (
    <section
      id="skills"
      aria-label="Technical Skills"
      className="mx-auto max-w-7xl border-t border-[#F2F4F1]/12 px-4 py-16 sm:px-8 sm:py-24"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
        <div>
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#FFC928]">
            07 // SKILLS
          </span>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#F2F4F1] sm:text-4xl">
            Technical Skills
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#A4AAB0]">
            Grouped by field, with where I used or learned each one.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              "All",
              "Built with Projects",
              "Coursework & Training",
              "Currently Learning",
            ] as SkillTrackFilter[]
          ).map((tab) => (
            <MagneticButton
              key={tab}
              onClick={() => setTrackFilter(tab)}
              strength={0.14}
              className={`cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors ${
                trackFilter === tab
                  ? "border-[#FFC928] bg-[#FFC928] font-semibold text-[#1C1D20]"
                  : "border-[#F2F4F1]/15 bg-[#23252A] text-[#A4AAB0] hover:border-[#FFC928]/60 hover:text-[#F2F4F1]"
              }`}
            >
              {tab}
            </MagneticButton>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {grouped.map(([groupName, entries], groupIdx) => {
          const GroupIcon = GROUP_ICONS[groupName];

          return (
            <motion.div
              key={groupName}
              initial={reduced ? false : { opacity: 0.45, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.45, delay: Math.min(groupIdx * 0.05, 0.2) }}
              className="bento-card flex flex-col justify-between rounded-2xl p-6"
            >
              <div>
                <div className="mb-5 flex items-center justify-between border-b border-[#F2F4F1]/12 pb-3.5">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#F2F4F1]/15 bg-[#151619] text-[#FFC928]">
                      <GroupIcon className="h-4 w-4" />
                    </div>
                    <h3 className="font-display text-base font-semibold text-[#F2F4F1]">
                      {groupName}
                    </h3>
                  </div>
                  <span className="font-mono-tech text-[11px] text-[#A4AAB0]">
                    {String(entries.length).padStart(2, "0")}
                  </span>
                </div>

                <div className="space-y-4">
                  {entries.map(({ skill, track, targetHref }) => {
                    const targetId = targetHref.replace("#", "");
                    return (
                      <div
                        key={skill.id}
                        className="rounded-xl border border-[#F2F4F1]/10 bg-[#151619] p-4 transition-colors hover:border-[#FFC928]/45"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-display text-base font-semibold text-[#F2F4F1]">
                            {skill.name}
                          </span>
                          <span
                            className={`rounded-md border px-2 py-0.5 font-mono-tech text-[10px] uppercase tracking-wider ${trackBadgeClass(
                              track,
                            )}`}
                          >
                            {track}
                          </span>
                        </div>

                        {skill.description && (
                          <p className="mt-2 text-xs leading-relaxed text-[#A4AAB0]">
                            {skill.description}
                          </p>
                        )}

                        <div className="mt-3 flex items-center justify-between">
                          <span className="font-mono-tech text-[10px] text-[#A4AAB0]/85">
                            {skill.proficiencyLabel}
                          </span>
                          <MagneticButton
                            onClick={() => onNavigateSection(targetId)}
                            strength={0.16}
                            className="inline-flex min-h-7 cursor-pointer items-center gap-1 font-mono-tech text-[11px] text-[#FFC928] transition-colors hover:text-[#F2F4F1]"
                          >
                            {targetId === "certificates"
                              ? "See certificates"
                              : targetId === "research"
                                ? "See research"
                                : "See projects"}
                            <ArrowUpRight className="h-3 w-3" />
                          </MagneticButton>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
