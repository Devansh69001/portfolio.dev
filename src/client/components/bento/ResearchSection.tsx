import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, BookOpen, Cpu, Database, FileCheck2, ShieldCheck } from "lucide-react";
import type { CertificateItem } from "@shared/types";
import { MagneticButton } from "./MagneticButton.tsx";

interface ResearchSectionProps {
  certificates: CertificateItem[];
  onInspectDocument: (cert: CertificateItem) => void;
}

const ARCHITECTURE_LAYERS = [
  {
    step: "01",
    name: "Input Layer",
    icon: Database,
    detail: "Collects structured financial telemetry, market trends, operational metrics, and customer feedback.",
  },
  {
    step: "02",
    name: "Processing Layer",
    icon: Cpu,
    detail: "Applies analytics, ML performance scoring, and NLP modeling to synthesize strategic scenario options.",
  },
  {
    step: "03",
    name: "Decision Layer",
    icon: ShieldCheck,
    detail: "Outputs quarterly cost-cutting vs. expansion recommendations under human-in-the-loop oversight.",
  },
];

export function ResearchSection({ certificates, onInspectDocument }: ResearchSectionProps) {
  const reduced = useReducedMotion();

  const presentationCert = certificates.find(
    (c) => c.id === "cert-nceambt-presentation" || c.name.toLowerCase().includes("presentation"),
  );
  const paperCert = certificates.find(
    (c) => c.id === "cert-nceambt-paper" || c.name.toLowerCase().includes("virtual ceo"),
  );

  return (
    <section
      id="research"
      aria-label="Research and Innovation"
      className="mx-auto max-w-7xl border-t border-[#F2F4F1]/12 px-4 py-16 sm:px-8 sm:py-24"
    >
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#FFC928]">
            04 // RESEARCH &amp; INNOVATION
          </span>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#F2F4F1] sm:text-4xl">
            Conference Research &amp; Conceptual Systems
          </h2>
        </div>
        <span className="rounded-md border border-[#FFC928]/45 bg-[#FFC928]/15 px-3 py-1 font-mono-tech text-[11px] text-[#FFC928]">
          NCEAMBT 2025 • PAPER P042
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
              <span>Applied AI Governance</span>
              <span>•</span>
              <span className="text-[#FFC928]">26–27 September 2025</span>
              <span>•</span>
              <span>SSCASC, Tumakuru (AICTE Sponsored)</span>
            </div>

            <h3 className="mt-4 font-display text-2xl font-bold leading-snug text-[#F2F4F1] sm:text-3xl">
              Artificial Intelligence as a Virtual CEO: A Conceptual Framework and Prototype
            </h3>

            <p className="mt-4 text-sm leading-relaxed text-[#A4AAB0] sm:text-base">
              Investigates how executive decision-support algorithms can augment corporate planning,
              risk simulation, and quarterly strategy analysis—while analyzing irreducibly human
              leadership constraints such as empathy, ethical accountability, and stakeholder trust.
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
                  View Presentation Certificate (PDF)
                </MagneticButton>
              )}
              {paperCert && (
                <MagneticButton
                  onClick={() => onInspectDocument(paperCert)}
                  strength={0.22}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#F2F4F1]/20 bg-[#151619] px-4 py-2.5 font-display text-xs font-semibold text-[#F2F4F1] transition-colors hover:border-[#FFC928] hover:text-[#FFC928]"
                >
                  <BookOpen className="h-4 w-4 text-[#FFC928]" />
                  Read Research Manuscript (PDF)
                </MagneticButton>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#F2F4F1]/12 bg-[#151619] p-5">
            <div className="space-y-4">
              <div className="border-b border-[#F2F4F1]/12 pb-3">
                <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#FFC928]">
                  Conference Presentation Record
                </span>
                <p className="mt-1 font-display text-sm font-semibold text-[#F2F4F1]">
                  Two-Day National Conference: &ldquo;Exploring AI and ML for Better Tomorrow&rdquo;
                </p>
                <p className="mt-1 text-xs text-[#A4AAB0]">
                  Organized by Dept. of BCA, Sree Siddaganga College of Arts, Science &amp; Commerce,
                  Tumakuru • Technical Sponsorship: AICTE
                </p>
              </div>

              <div className="space-y-2 text-xs text-[#A4AAB0]">
                <div className="flex items-start gap-2">
                  <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FFC928]" />
                  <span>
                    <strong className="text-[#F2F4F1]">15-Slide Deck (P042):</strong> Covers AI
                    evolution, Reinforcement Learning strategy framing, &ldquo;Micro-CEOs&rdquo;,
                    prototype validation, and hybrid human–AI synergy.
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FFC928]" />
                  <span>
                    <strong className="text-[#F2F4F1]">Python Simulation:</strong> Contrastive
                    scenario testing across declining revenue inputs (cost discipline) vs. expansion
                    scenarios (growth &amp; R&amp;D allocation).
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-[#FFC928]/35 bg-[#FFC928]/10 p-3.5 text-xs leading-relaxed text-[#F2F4F1]/85">
              <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#FFC928]">
                Verification Status
              </span>
              <p className="mt-1">
                Paper presentation is verified by the official NCEAMBT 2025 certificate. Official
                proceedings DOI/indexing and final co-author/advisor attribution (variants note Dr.
                Ranjini P S and Dr. Gowramma G.S., DBIT) are not claimed as indexed publications
                pending publisher verification.
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
