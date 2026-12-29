import { ChevronDown, FileText, LoaderCircle, Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { useId, useState } from "react";
import { play, PLAYBACK_RATES, setMuted, setRate, toggle, usePlayer, useTrackPlayback } from "../../narration/player.ts";
import { formatTime, type NarrationTrack } from "../../narration/tracks.ts";
import { SeekBar } from "./SeekBar.tsx";
import { Transcript } from "./Transcript.tsx";

const SMALL_BUTTON =
  "inline-flex h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#F2F4F1]/15 bg-[#151619] px-3 text-xs font-medium text-[#F2F4F1] transition-colors hover:border-[#FFC928] hover:text-[#FFC928]";

const PART_LABELS = { overview: "Overview", detailed: "Full walkthrough" } as const;

export function NarrationPlayer({
  tracks,
  title,
  playLabel,
}: {
  /** One recording, or an overview and a full walkthrough to choose from. */
  tracks: NarrationTrack[];
  /** What is being narrated, for example a project name. */
  title: string;
  playLabel: string;
}) {
  const transcriptId = useId();
  const loaded = usePlayer().track;
  const [chosen, setChosen] = useState(loaded?.id);
  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const track = tracks.find((t) => t.id === chosen) ?? tracks[0];
  if (!track) return null;

  return (
    <div data-narration={track.script}>
      {tracks.length > 1 && (
        <div role="group" aria-label="Choose a recording" className="mb-4 inline-flex rounded-xl border border-[#F2F4F1]/15 bg-[#151619] p-1">
          {tracks.map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={option.id === track.id}
              onClick={() => setChosen(option.id)}
              className={`min-h-10 cursor-pointer rounded-lg px-3 text-xs font-medium transition-colors sm:px-4 ${
                option.id === track.id ? "bg-[#F2F4F1] text-[#1C1D20]" : "text-[#A4AAB0] hover:text-[#F2F4F1]"
              }`}
            >
              {PART_LABELS[option.part]} <span className="font-mono-tech">{formatTime(option.duration)}</span>
            </button>
          ))}
        </div>
      )}
      <Controls
        key={track.id}
        track={track}
        title={title}
        playLabel={playLabel}
        transcriptId={transcriptId}
        transcriptOpen={transcriptOpen}
        onToggleTranscript={() => setTranscriptOpen((open) => !open)}
      />
    </div>
  );
}

function Controls({
  track,
  title,
  playLabel,
  transcriptId,
  transcriptOpen,
  onToggleTranscript,
}: {
  track: NarrationTrack;
  title: string;
  playLabel: string;
  transcriptId: string;
  transcriptOpen: boolean;
  onToggleTranscript: () => void;
}) {
  const { status, running, time, rate, muted } = useTrackPlayback(track);
  const started = time > 0 && status !== "ended";
  const label = running ? "Pause" : status === "ended" ? "Play again" : started ? "Resume" : playLabel;

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
        <button
          type="button"
          onClick={() => toggle(track, title)}
          aria-busy={status === "loading"}
          className="inline-flex min-h-12 shrink-0 cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-[#FFC928] px-5 font-display text-sm font-bold text-[#1C1D20] transition-colors hover:bg-[#F2F4F1]"
        >
          {status === "loading" ? (
            <LoaderCircle className="h-5 w-5 animate-spin motion-reduce:animate-none" />
          ) : running ? (
            <Pause className="h-5 w-5 fill-current" />
          ) : (
            <Play className="h-5 w-5 fill-current" />
          )}
          {label}
        </button>

        <div className="min-w-0 flex-1">
          <SeekBar track={track} time={time} title={title} />
          <div className="mt-1.5 flex justify-between font-mono-tech text-xs tabular-nums text-[#A4AAB0]">
            <span>{formatTime(time)}</span>
            <span>{formatTime(track.duration)}</span>
          </div>
        </div>
      </div>

      <p role="status" className="sr-only">
        {status === "loading" ? "Loading audio" : ""}
      </p>
      {status === "error" && (
        <div role="alert" className="mt-4 flex flex-wrap items-center gap-3 rounded-lg border border-[#FFC928]/45 bg-[#FFC928]/10 px-4 py-3 text-sm text-[#F2F4F1]">
          <span className="min-w-0 flex-1">The audio did not load. Check your connection, or read the full explanation instead.</span>
          <button type="button" onClick={() => play(track, title)} className={SMALL_BUTTON}>
            Try again
          </button>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => play(track, title, 0)} className={SMALL_BUTTON}>
          <RotateCcw className="h-4 w-4" />
          Restart
        </button>
        <div className="relative">
          <select
            value={rate}
            onChange={(event) => setRate(Number(event.target.value))}
            aria-label="Playback speed"
            className={`${SMALL_BUTTON} appearance-none pr-8`}
          >
            {PLAYBACK_RATES.map((value) => (
              <option key={value} value={value}>
                Speed {value}×
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 h-3 w-3 -translate-y-1/2" />
        </div>
        <button
          type="button"
          onClick={() => setMuted(!muted)}
          aria-pressed={muted}
          aria-label="Mute"
          title={muted ? "Unmute" : "Mute"}
          className={SMALL_BUTTON}
        >
          {muted ? <VolumeX className="h-4 w-4 text-[#FFC928]" /> : <Volume2 className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={onToggleTranscript}
          aria-expanded={transcriptOpen}
          aria-controls={transcriptOpen ? transcriptId : undefined}
          className={`${SMALL_BUTTON} sm:ml-auto`}
        >
          <FileText className="h-4 w-4" />
          {transcriptOpen ? "Hide Explanation" : "Read Full Explanation"}
        </button>
      </div>

      {transcriptOpen && (
        <Transcript id={transcriptId} track={track} title={title} time={time} started={status !== "idle" || time > 0} />
      )}
    </>
  );
}
