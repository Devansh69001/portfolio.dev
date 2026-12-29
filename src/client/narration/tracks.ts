import manifest from "./manifest.json";
import { type NarrationPart, parseScript, type ScriptSection } from "./script.ts";

export const INTRODUCTION = "introduction";
export const EARLIER_PROJECT = "kisan-sewa";

export interface NarrationTrack {
  /** "<script>/<part>", for example "trinetra/detailed". */
  id: string;
  /** Project slug, or "introduction". */
  script: string;
  part: NarrationPart;
  src: string;
  duration: number;
  /** Second at which each transcript section starts. */
  starts: number[];
  /** Loudness of the recording from start to end, 0 to 100. */
  waveform: number[];
}

type ManifestEntry = (typeof manifest.tracks)[keyof typeof manifest.tracks];
const ENTRIES = manifest.tracks as Record<string, ManifestEntry>;

export function getTrack(script: string, part: NarrationPart): NarrationTrack | null {
  const id = `${script}/${part}`;
  const entry = ENTRIES[id];
  if (!entry) return null;
  const { duration, starts, waveform } = entry;
  return { id, script, part, src: `${entry.src}?v=${entry.version}`, duration, starts, waveform };
}

/** Every recording for a project, shortest first. Empty for projects added later in the CMS. */
export function getTracks(script: string): NarrationTrack[] {
  return (["overview", "detailed"] as const).flatMap((part) => getTrack(script, part) ?? []);
}

const SCRIPT_FILES = import.meta.glob<string>("./scripts/*.md", { query: "?raw", import: "default" });

export async function loadTranscript(track: NarrationTrack): Promise<ScriptSection[]> {
  const load = SCRIPT_FILES[`./scripts/${track.script}.md`];
  if (!load) throw new Error(`No transcript for ${track.id}`);
  return parseScript(await load())[track.part] ?? [];
}

export function formatTime(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

/** For screen readers: "1 minute 5 seconds". */
export function spokenTime(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(total / 60);
  const unit = (n: number, name: string) => `${n} ${name}${n === 1 ? "" : "s"}`;
  if (!minutes) return unit(total, "second");
  return total % 60 ? `${unit(minutes, "minute")} ${unit(total % 60, "second")}` : unit(minutes, "minute");
}
