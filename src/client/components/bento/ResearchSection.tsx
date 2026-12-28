import { motion, useReducedMotion } from "framer-motion";
import { Cpu, Database, FileCheck2, FlaskConical, ShieldCheck } from "lucide-react";
import type { CertificateItem } from "@shared/types";
import { MagneticButton } from "./MagneticButton.tsx";

interface ResearchSectionProps {
  certificates: CertificateItem[];
  onInspectDocument: (cert: CertificateItem) => void;
  onOpenPrototype?: () => void;
}

const ARCHITECTURE_LAYERS = [
  {
    step: "01",
    name: "Input Layer",
    icon: Database,
    detail: "Financial, operational, market and customer data.",
  },
  {
    step: "02",
    name: "Processing Layer",
    icon: Cpu,
    detail: "Analysis and scoring of the options. The prototype uses simple scoring rules here.",
  },
  {
    step: "03",
    name: "Decision Layer",
    icon: ShieldCheck,
    detail: "A recommendation for the quarter, reviewed by a person.",
  },
];

const PAPER_FACTS: Array<[string, string]> = [
  ["Status", "Presented. Not listed as published: there is no DOI or proceedings link yet."],
  ["Authors", "Devansh Gupta and Dr. Ranjini P S, Department of AI & Data Science, DBIT"],
  ["Conference", "Two-day national conference “Exploring AI and ML for Better Tomorrow” (NCEAMBT 2025)"],
  ["Organiser", "Department of BCA, Sree Siddaganga College of Arts, Science & Commerce, Tumakuru; technically sponsored by AICTE"],
  ["Paper ID", "P042"],
  ["Keywords", "Artificial intelligence, virtual CEO, decision-making, corporate leadership, business strategy"],
];

export function ResearchSection({
  certificates,
  onInspectDocument,
  onOpenPrototype,
}: ResearchSectionProps) {
  const reduced = useReducedMotion();

  const presentationCert = certificates.find(
    (c) => c.id === "cert-nceambt-presentation" || c.name.toLowerCase().includes("presentation"),
  );
  return (
    <section
      id="research"
      aria-label="Research and publications"
      className="mx-auto max-w-7xl border-t border-[#F2F4F1]/12 px-4 py-16 sm:px-8 sm:py-24"
    >
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#FFC928]">
            04 // RESEARCH
          </span>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#F2F4F1] sm:text-4xl">
            Research &amp; Publications
          </h2>
        </div>
        <span className="rounded-md border border-[#FFC928]/45 bg-[#FFC928]/15 px-3 py-1 font-mono-tech text-[11px] text-[#FFC928]">
          Presented at a national conference
        </span>
      </div>

      <motion.div
        initial={reduced ? false : { opacity: 0.45, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.55 }}
        className="bento-card rounded-2xl p-6 sm:p-10"
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[11px] uppercase tracking-wider text-[#A4AAB0]">
              <span className="text-[#FFC928]">26–27 September 2025</span>
              <span>•</span>
              <span>NCEAMBT 2025, Tumakuru</span>
            </div>

            <h3 className="mt-4 font-display text-2xl font-bold leading-snug text-[#F2F4F1] sm:text-3xl">
              Artificial Intelligence as a Virtual CEO: A Conceptual Framework and Prototype
            </h3>

            <p className="mt-4 text-sm leading-relaxed text-[#A4AAB0] sm:text-base">
              The paper asks how much of a chief executive&apos;s work an AI system could realistically
              do. It proposes a three-layer framework, tests it with a Python prototype that makes
              quarterly recommendations, and discusses what should stay with people: ethics,
              accountability and leadership.
            </p>

            <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {ARCHITECTURE_LAYERS.map((layer) => {
                const Icon = layer.icon;
                return (
                  <div
                    key={layer.step}
                    className="rounded-xl border border-[#F2F4F1]/12 bg-[#151619] p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-tech text-[10px] text-[#A4AAB0]">
                        LAYER {layer.step}
                      </span>
                      <Icon className="h-4 w-4 text-[#FFC928]" />
                    </div>
                    <h4 className="mt-2 font-display text-sm font-semibold text-[#F2F4F1]">
                      {layer.name}
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#A4AAB0]">
                      {layer.detail}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              {presentationCert && (
                <MagneticButton
                  onClick={() => onInspectDocument(presentationCert)}
                  strength={0.22}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#FFC928] px-4 py-2.5 font-display text-xs font-bold text-[#1C1D20] transition-colors hover:bg-[#F2F4F1]"
                >
                  <FileCheck2 className="h-4 w-4" />
                  View presentation certificate
                </MagneticButton>
              )}
              {onOpenPrototype && (
                <MagneticButton
                  onClick={onOpenPrototype}
                  strength={0.22}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#F2F4F1]/20 bg-[#151619] px-4 py-2.5 font-display text-xs font-semibold text-[#F2F4F1] transition-colors hover:border-[#FFC928] hover:text-[#FFC928]"
                >
                  <FlaskConical className="h-4 w-4 text-[#FFC928]" />
                  See the prototype
                </MagneticButton>
              )}
            </div>
          </div>

          <dl className="h-fit space-y-4 rounded-xl border border-[#F2F4F1]/12 bg-[#151619] p-5 text-sm">
            {PAPER_FACTS.map(([term, detail]) => (
              <div key={term} className="border-b border-[#F2F4F1]/10 pb-3 last:border-0 last:pb-0">
                <dt className="text-xs text-[#FFC928]">{term}</dt>
                <dd className="mt-1 leading-relaxed text-[#F2F4F1]/90">{detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </motion.div>
    </section>
  );
}
