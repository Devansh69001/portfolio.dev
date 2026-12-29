import { Headphones } from "lucide-react";
import { toggle, useTrackPlayback } from "../../narration/player.ts";
import { formatTime, spokenTime, type NarrationTrack } from "../../narration/tracks.ts";
import { SoundBars } from "./SoundBars.tsx";

/** Compact start button. The controls then appear in the small player at the bottom. */
export function ListenButton({
  track,
  title,
  label = "Listen",
  className = "",
}: {
  track: NarrationTrack;
  title: string;
  label?: string;
  className?: string;
}) {
  const { running } = useTrackPlayback(track);
  return (
    <button
      type="button"
      onClick={() => toggle(track, title)}
      aria-label={running ? `Pause: ${title}` : `${label}: ${title}, ${spokenTime(track.duration)}`}
      className={`inline-flex cursor-pointer items-center gap-1.5 transition-colors ${className}`}
    >
      {running ? <SoundBars /> : <Headphones className="h-3.5 w-3.5" />}
      {running ? "Pause" : label}
      {!running && <span className="font-mono-tech opacity-80">{formatTime(track.duration)}</span>}
    </button>
  );
}
