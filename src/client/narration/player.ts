import { useSyncExternalStore } from "react";
import type { NarrationTrack } from "./tracks.ts";

/**
 * The whole site shares one audio element, so two narrations can never play at once. Nothing is
 * downloaded until a visitor presses play, and every recording remembers where it was stopped.
 */

export type PlayerStatus = "idle" | "loading" | "playing" | "paused" | "ended" | "error";

export const PLAYBACK_RATES = [0.75, 1, 1.25, 1.5, 2] as const;

interface PlayerState {
  track: NarrationTrack | null;
  /** What the track is called in the small player and on the lock screen. */
  title: string;
  status: PlayerStatus;
  rate: number;
  muted: boolean;
  /** Last position of every track that was started, in seconds. */
  positions: Record<string, number>;
}

let state: PlayerState = {
  track: null,
  title: "",
  status: "idle",
  rate: 1,
  muted: false,
  positions: {},
};
let audio: HTMLAudioElement | null = null;
const listeners = new Set<() => void>();

function update(patch: Partial<PlayerState>) {
  state = { ...state, ...patch };
  for (const listener of listeners) listener();
}

function setPosition(track: NarrationTrack, time: number) {
  update({ positions: { ...state.positions, [track.id]: time } });
}

function getAudio(): HTMLAudioElement {
  if (audio) return audio;
  const el = new Audio();
  el.preload = "none";
  el.addEventListener("playing", () => update({ status: "playing" }));
  el.addEventListener("waiting", () => {
    if (!el.paused) update({ status: "loading" });
  });
  el.addEventListener("pause", () => {
    // The event arrives late, so by now another track may already be starting.
    if (state.track && el.paused && !el.ended && state.status !== "error") update({ status: "paused" });
  });
  el.addEventListener("loadedmetadata", () => {
    // Some browsers forget a start position that was set before the file loaded.
    const start = state.track ? state.positions[state.track.id] ?? 0 : 0;
    if (Math.abs(el.currentTime - start) > 0.3) el.currentTime = start;
  });
  el.addEventListener("timeupdate", () => {
    // Between a track change and its first data the time is 0, which is not a real position.
    if (state.track && el.readyState > 0 && !el.ended) setPosition(state.track, el.currentTime);
  });
  el.addEventListener("ended", () => {
    if (state.track) setPosition(state.track, state.track.duration);
    update({ status: "ended" });
  });
  el.addEventListener("error", () => {
    if (state.track) update({ status: "error" });
  });
  audio = el;
  return el;
}

function describeForDevice(title: string) {
  if (!("mediaSession" in navigator)) return;
  navigator.mediaSession.metadata = new MediaMetadata({ title, artist: "Portfolio narration" });
  navigator.mediaSession.setActionHandler("play", () => {
    if (state.track) play(state.track, state.title);
  });
  navigator.mediaSession.setActionHandler("pause", pause);
}

/** Starts or resumes a track. Call it from a click, because browsers block sound otherwise. */
export function play(track: NarrationTrack, title: string, from?: number) {
  const el = getAudio();
  const saved = state.positions[track.id] ?? 0;
  const start = from ?? (saved >= track.duration - 0.3 ? 0 : saved);

  if (state.track?.id !== track.id || state.status === "error") {
    el.pause();
    update({ track, title, status: "loading", positions: { ...state.positions, [track.id]: start } });
    el.src = track.src;
    describeForDevice(title);
  }
  if (Math.abs(el.currentTime - start) > 0.3 || el.ended) el.currentTime = start;
  el.defaultPlaybackRate = state.rate;
  el.playbackRate = state.rate;
  el.muted = state.muted;
  if (el.readyState < HTMLMediaElement.HAVE_FUTURE_DATA) update({ status: "loading" });
  setPosition(track, start);

  el.play().catch((error: unknown) => {
    // AbortError only means that another click replaced this one.
    if (state.track?.id !== track.id || (error instanceof DOMException && error.name === "AbortError")) return;
    const blocked = error instanceof DOMException && error.name === "NotAllowedError";
    update({ status: blocked ? "paused" : "error" });
  });
}

export function pause() {
  audio?.pause();
}

export function toggle(track: NarrationTrack, title: string) {
  const running = state.status === "playing" || state.status === "loading";
  if (state.track?.id === track.id && running) pause();
  else play(track, title);
}

/** Moves within a track. A track that is not loaded yet starts from there on the next play. */
export function seek(track: NarrationTrack, time: number) {
  const target = Math.min(Math.max(time, 0), track.duration);
  if (state.track?.id === track.id && audio && audio.readyState > 0) audio.currentTime = target;
  setPosition(track, target);
  if (state.track?.id === track.id && state.status === "ended") update({ status: "paused" });
}

export function setRate(rate: number) {
  if (audio) {
    audio.defaultPlaybackRate = rate;
    audio.playbackRate = rate;
  }
  update({ rate });
}

export function setMuted(muted: boolean) {
  if (audio) audio.muted = muted;
  update({ muted });
}

/** Pauses whatever is running, unless it belongs to this project. */
export function pauseUnless(script: string) {
  if (state.track?.script !== script) pause();
}

/** Stops playback and hides the small player. */
export function close() {
  pause();
  update({ track: null, title: "", status: "idle" });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function usePlayer(): PlayerState {
  return useSyncExternalStore(subscribe, () => state);
}

/** The player as one track sees it: idle unless that track is the loaded one. */
export function useTrackPlayback(track: NarrationTrack) {
  const player = usePlayer();
  const active = player.track?.id === track.id;
  const status: PlayerStatus = active ? player.status : "idle";
  return {
    status,
    running: status === "playing" || status === "loading",
    time: Math.min(player.positions[track.id] ?? 0, track.duration),
    rate: player.rate,
    muted: player.muted,
  };
}
