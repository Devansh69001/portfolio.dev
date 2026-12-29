import { Play } from "lucide-react";
import { useEffect, useState } from "react";
import { play } from "../../narration/player.ts";
import type { ScriptSection } from "../../narration/script.ts";
import { formatTime, loadTranscript, type NarrationTrack } from "../../narration/tracks.ts";

/** The written version of a recording. It is the exact text that was spoken. */
export function Transcript({
  id,
  track,
  title,
  time,
  started,
}: {
  id: string;
  track: NarrationTrack;
  title: string;
  time: number;
  started: boolean;
}) {
  const [sections, setSections] = useState<ScriptSection[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    setSections(null);
    setFailed(false);
    loadTranscript(track).then(
      (loaded) => current && setSections(loaded),
      () => current && setFailed(true),
    );
    return () => {
      current = false;
    };
  }, [track.id]);

  const activeIndex = started ? track.starts.findLastIndex((start) => time >= start - 0.1) : -1;

  return (
    <div id={id} className="mt-5 border-t border-[#F2F4F1]/12 pt-5">
      {failed && (
        <p role="alert" className="text-sm text-[#F2F4F1]">
          The text could not load. Reload the page to try again.
        </p>
      )}
      {!failed && !sections && <p role="status" className="text-sm text-[#A4AAB0]">Loading text…</p>}
      <ol className="space-y-1">
        {sections?.map((section, index) => (
          <li
            key={section.heading}
            aria-current={index === activeIndex ? "true" : undefined}
            className={`rounded-r-lg border-l-2 py-2.5 pl-4 pr-2 transition-colors ${
              index === activeIndex ? "border-[#FFC928] bg-[#FFC928]/8" : "border-[#F2F4F1]/12"
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <h4 className="font-display text-sm font-semibold text-[#FFC928]">{section.heading}</h4>
              <button
                type="button"
                onClick={() => play(track, title, track.starts[index] ?? 0)}
                aria-label={`Play from ${section.heading}`}
                className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2 font-mono-tech text-xs text-[#A4AAB0] hover:text-[#FFC928]"
              >
                <Play className="h-3 w-3" />
                {formatTime(track.starts[index] ?? 0)}
              </button>
            </div>
            <p className="max-w-[68ch] text-sm leading-relaxed text-[#F2F4F1]/90 sm:text-[0.95rem]">{section.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
