import type { NarrationTrack } from "../../narration/tracks.ts";
import { NarrationPlayer } from "./NarrationPlayer.tsx";

export const INTRO_TITLE = "My Engineering Journey";

export function IntroNarrationSection({ track }: { track: NarrationTrack }) {
  return (
    <section id="listen" aria-labelledby="listen-heading" className="mx-auto max-w-7xl px-4 pt-14 sm:px-8 sm:pt-20">
      <div className="bento-card grid grid-cols-1 gap-7 rounded-2xl p-6 sm:p-9 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
        <div>
          <h2 id="listen-heading" className="font-display text-2xl font-bold tracking-tight text-[#F2F4F1] sm:text-3xl">
            Listen to My Engineering Journey
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[#A4AAB0] sm:text-base">
            Take a few minutes to explore my engineering journey, technical interests, projects, research and
            achievements through a narrated introduction.
          </p>
          <p className="mt-3 text-xs text-[#A4AAB0]">Read by an AI narrator.</p>
        </div>
        <div className="min-w-0 self-center">
          <NarrationPlayer tracks={[track]} title={INTRO_TITLE} playLabel="Play Introduction" />
        </div>
      </div>
    </section>
  );
}
