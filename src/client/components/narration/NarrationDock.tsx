import { LoaderCircle, Pause, Play, X } from "lucide-react";
import { useEffect, useState } from "react";
import { close, toggle, usePlayer, useTrackPlayback } from "../../narration/player.ts";
import { formatTime, type NarrationTrack } from "../../narration/tracks.ts";
import { SeekBar } from "./SeekBar.tsx";

/** Keeps the controls in reach while a narration runs and its full player is off screen. */
export function NarrationDock({ hidden, onOpen }: { hidden: boolean; onOpen: (script: string) => void }) {
  const { track, title } = usePlayer();
  const playerVisible = usePlayerOnScreen(track?.script ?? null, hidden);
  if (!track || hidden || playerVisible) return null;
  return <Dock track={track} title={title} onOpen={onOpen} />;
}

function usePlayerOnScreen(script: string | null, hidden: boolean): boolean {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    setVisible(false);
    const player = script && !hidden ? document.querySelector(`[data-narration="${CSS.escape(script)}"]`) : null;
    if (!player) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(Boolean(entry?.isIntersecting)), {
      threshold: 0.4,
    });
    observer.observe(player);
    return () => observer.disconnect();
  }, [script, hidden]);
  return visible;
}

const ICON_BUTTON = "flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors";

function Dock({ track, title, onOpen }: { track: NarrationTrack; title: string; onOpen: (script: string) => void }) {
  const { status, running, time } = useTrackPlayback(track);
  return (
    <>
      {/* Keeps the end of the page readable above the fixed player. */}
      <div aria-hidden="true" className="h-28" />
      <section
        aria-label="Narration player"
        className="narration-dock fixed inset-x-3 bottom-3 z-40 mx-auto flex max-w-2xl items-center gap-3 rounded-2xl border border-[#FFC928]/40 bg-[#23252A] p-2.5 shadow-2xl"
      >
        <button
          type="button"
          onClick={() => toggle(track, title)}
          aria-label={running ? "Pause narration" : status === "ended" ? "Play again" : "Resume narration"}
          className={`${ICON_BUTTON} bg-[#FFC928] text-[#1C1D20] hover:bg-[#F2F4F1]`}
        >
          {status === "loading" ? (
            <LoaderCircle className="h-5 w-5 animate-spin motion-reduce:animate-none" />
          ) : running ? (
            <Pause className="h-5 w-5 fill-current" />
          ) : (
            <Play className="h-5 w-5 fill-current" />
          )}
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-3">
            <button
              type="button"
              onClick={() => onOpen(track.script)}
              aria-label={`Show the full player for ${title}`}
              className="min-w-0 cursor-pointer truncate text-left font-display text-sm font-semibold text-[#F2F4F1] hover:text-[#FFC928]"
            >
              {title}
            </button>
            <span className="shrink-0 font-mono-tech text-xs tabular-nums text-[#A4AAB0]">
              {formatTime(time)} / {formatTime(track.duration)}
            </span>
          </div>
          {status === "error" ? (
            <p role="alert" className="text-xs text-[#FFC928]">
              The audio did not load. Press play to try again.
            </p>
          ) : (
            <SeekBar track={track} time={time} title={title} slim />
          )}
        </div>
        <button type="button" onClick={close} aria-label="Stop and close player" className={`${ICON_BUTTON} text-[#A4AAB0] hover:text-[#FFC928]`}>
          <X className="h-4 w-4" />
        </button>
      </section>
    </>
  );
}
