import type { NarrationTrack } from "../../narration/tracks.ts";
import { spokenTime } from "../../narration/tracks.ts";
import { seek } from "../../narration/player.ts";

/** Progress bar over the waveform. A real range input, so mouse, touch and keyboard all work. */
export function SeekBar({
  track,
  time,
  title,
  slim = false,
}: {
  track: NarrationTrack;
  time: number;
  title: string;
  slim?: boolean;
}) {
  const progress = track.duration ? time / track.duration : 0;
  return (
    <div
      className={`relative rounded-md has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-[#FFC928] ${slim ? "h-6" : "h-14"}`}
    >
      {slim ? (
        <div aria-hidden="true" className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 overflow-hidden rounded-full bg-[#F2F4F1]/20">
          <div className="h-full bg-[#FFC928]" style={{ width: `${progress * 100}%` }} />
        </div>
      ) : (
        <div aria-hidden="true" className="flex h-full items-center gap-[2px]">
          {track.waveform.map((level, index) => (
            <span
              key={index}
              className={`min-w-0 flex-1 rounded-full transition-colors duration-200 ${
                (index + 0.5) / track.waveform.length <= progress ? "bg-[#FFC928]" : "bg-[#F2F4F1]/25"
              }`}
              style={{ height: `${level}%` }}
            />
          ))}
        </div>
      )}
      <input
        type="range"
        min={0}
        max={track.duration}
        step={1}
        value={time}
        onChange={(event) => seek(track, Number(event.target.value))}
        onKeyDown={(event) => {
          const jump = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[event.key];
          if (!jump) return;
          event.preventDefault();
          seek(track, time + jump);
        }}
        aria-label={`Position in ${title}`}
        aria-valuetext={`${spokenTime(time)} of ${spokenTime(track.duration)}`}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
      />
    </div>
  );
}
