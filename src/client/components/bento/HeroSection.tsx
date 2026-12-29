import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowRight, Download, FileText } from "lucide-react";
import { lazy, Suspense, type MouseEvent, useRef, useState } from "react";
import { isPlaceholderText, mediaUrl } from "@shared/placeholders";
import type { PortfolioSettings, ProfileData } from "@shared/types";
import { CurlNoiseCanvas } from "./CurlNoiseCanvas.tsx";
import { getTrack, INTRODUCTION } from "../../narration/tracks.ts";
import { INTRO_TITLE } from "../narration/IntroNarrationSection.tsx";
import { ListenButton } from "../narration/ListenButton.tsx";
import { MagneticButton } from "./MagneticButton.tsx";

const HeroOrbitalCanvas = lazy(() =>
  import("./HeroOrbitalCanvas.tsx").then((m) => ({ default: m.HeroOrbitalCanvas })),
);

export function HeroSection({
  profile,
  settings,
  onExploreProjects,
  onJumpToResearch,
}: {
  profile: ProfileData;
  settings: PortfolioSettings;
  onExploreProjects: () => void;
  onJumpToResearch: () => void;
}) {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });

  const handlePointer = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPointer({
      x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
      y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
    });
  };

  const resumeHref = mediaUrl(profile.resumeFileKey);
  const introduction = getTrack(INTRODUCTION, "overview");
  const hasAvailability =
    Boolean(profile.availabilityStatus) && !isPlaceholderText(profile.availabilityStatus);

  const nameWords = profile.fullName.toUpperCase().split(/\s+/).filter(Boolean);

  return (
    <section
      id="home"
      ref={sectionRef}
      onMouseMove={handlePointer}
      className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#1C1D20] px-4 pb-12 pt-28 sm:px-8 sm:pt-32"
    >
      {/* Procedural Curl Noise Flow Field */}
      <div className="pointer-events-none absolute inset-0">
        <CurlNoiseCanvas opacity={0.58} />
      </div>

      {/* Subtle Grid & Ambient Sunshine Glow */}
      <div
        aria-hidden="true"
        className="tech-grid-pattern pointer-events-none absolute inset-0 opacity-25 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_78%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,201,40,0.1)_0%,rgba(242,244,241,0.03)_45%,transparent_72%)] blur-2xl"
      />

      {/* Slowly Rotating 3D Orbital Structure */}
      <Suspense fallback={null}>
        <HeroOrbitalCanvas pointer={pointer} />
      </Suspense>

      <div />

      {/* Foreground Typographic Centerpiece */}
      <div className="relative z-10 mx-auto w-full max-w-5xl text-center">
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="mb-7 flex flex-wrap items-center justify-center gap-3"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[#F2F4F1]/15 bg-[#23252A]/90 px-3.5 py-1 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#F2F4F1]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FFC928]" />
            {settings.heroEyebrow}
          </span>
          {hasAvailability && (
            <span className="inline-flex items-center gap-2 rounded-full border border-[#FFC928]/35 bg-[#FFC928]/10 px-3.5 py-1 font-mono-tech text-[11px] tracking-wide text-[#FFC928]">
              <span className="animate-node-pulse h-1.5 w-1.5 rounded-full bg-[#FFC928]" />
              {profile.availabilityStatus}
            </span>
          )}
        </motion.div>

        <h1 className="font-display text-5xl font-bold tracking-[-0.035em] text-[#F2F4F1] sm:text-7xl md:text-[5.5rem] md:leading-[0.98]">
          {nameWords.map((word, idx) => (
            <span key={`${word}-${idx}`} className="mx-2 inline-block overflow-hidden align-bottom">
              <motion.span
                initial={reduced ? false : { y: "108%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{
                  duration: 0.72,
                  delay: 0.12 + idx * 0.12,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="inline-block"
              >
                {word}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.p
          initial={reduced ? false : { opacity: 0, letterSpacing: "0.28em" }}
          animate={{ opacity: 1, letterSpacing: "0.2em" }}
          transition={{ duration: 0.75, delay: 0.32, ease: "easeOut" }}
          className="mt-5 font-mono-tech text-xs font-medium uppercase tracking-[0.2em] text-[#FFC928] sm:text-sm"
        >
          AI &amp; DATA SCIENCE ENGINEERING
        </motion.p>

        <motion.p
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.42 }}
          className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#A4AAB0] sm:text-lg"
        >
          {profile.shortIntro}
        </motion.p>

        {/* Dual Magnetic CTA Buttons */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.54 }}
          className="mt-9 flex flex-wrap items-center justify-center gap-4"
        >
          <MagneticButton
            onClick={onExploreProjects}
            strength={0.24}
            className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl bg-[#FFC928] px-6 py-3.5 font-display text-sm font-bold text-[#1C1D20] shadow-[0_12px_28px_-10px_rgba(255,201,40,0.45)] transition-colors hover:bg-[#F2F4F1]"
          >
            Explore Projects
            <ArrowRight className="h-4 w-4" />
          </MagneticButton>

          {resumeHref ? (
            <MagneticButton
              href={resumeHref}
              download
              strength={0.24}
              className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#F2F4F1]/25 bg-[#23252A]/90 px-6 py-3.5 font-display text-sm font-semibold text-[#F2F4F1] transition-colors hover:border-[#FFC928] hover:text-[#FFC928]"
            >
              <Download className="h-4 w-4 text-[#FFC928]" />
              Download Resume
            </MagneticButton>
          ) : (
            <MagneticButton
              onClick={onJumpToResearch}
              strength={0.24}
              className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#F2F4F1]/25 bg-[#23252A]/90 px-6 py-3.5 font-display text-sm font-semibold text-[#F2F4F1] transition-colors hover:border-[#FFC928] hover:text-[#FFC928]"
            >
              <FileText className="h-4 w-4 text-[#FFC928]" />
              Read about my research
            </MagneticButton>
          )}
        </motion.div>

        {introduction && (
          <motion.div
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.64 }}
            className="mt-5"
          >
            <ListenButton
              track={introduction}
              title={INTRO_TITLE}
              label="Play Introduction"
              className="min-h-11 rounded-lg bg-[#1C1D20]/85 px-3.5 text-sm font-medium text-[#F2F4F1] hover:text-[#FFC928]"
            />
          </motion.div>
        )}
      </div>

      {/* Bottom Transition Cue into Bento Grid */}
      <motion.div
        initial={reduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.72, duration: 0.6 }}
        className="relative z-10 mx-auto mt-12 flex w-full max-w-7xl items-center justify-between border-t border-[#F2F4F1]/12 pt-5 text-xs text-[#A4AAB0]"
      >
        <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em]">
          {profile.location}
        </span>
        <MagneticButton
          onClick={() => document.getElementById("bento-overview")?.scrollIntoView({ behavior: "smooth" })}
          strength={0.18}
          className="inline-flex cursor-pointer items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#A4AAB0] transition-colors hover:text-[#FFC928]"
        >
          Overview
          <ArrowDown className="h-3.5 w-3.5 text-[#FFC928]" />
        </MagneticButton>
      </motion.div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-b from-transparent to-[#1C1D20]"
      />
    </section>
  );
}
