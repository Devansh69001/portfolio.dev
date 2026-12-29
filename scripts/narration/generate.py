"""Turns the narration scripts into MP3 files and writes the narration manifest.

    python scripts/narration/generate.py --models <folder with the Kokoro files> [track ...]

Runs offline: no account, no API key and no cost. See docs/NARRATION.md for the setup.
Tracks whose script, voice and pronunciation have not changed are skipped.
"""

import argparse
import hashlib
import json
import re
import subprocess
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parents[2]
SCRIPTS = ROOT / "src/client/narration/scripts"
MANIFEST = ROOT / "src/client/narration/manifest.json"
AUDIO = ROOT / "public/audio"

VOICE = {"engine": "Kokoro-82M v1.0 (Apache-2.0)", "voice": "am_michael", "language": "en-us", "speed": 1.04}
BITRATE = "48k"
MAX_PHONEMES = 380  # The model accepts 510. Shorter pieces keep the delivery steady.
PAUSE_SENTENCES = 0.32
PAUSE_SECTIONS = 0.85
WAVEFORM_BARS = 72

PARTS = {"Overview": "overview", "Detailed explanation": "detailed"}


def parse(path: Path) -> dict[str, list[tuple[str, str]]]:
    """Same format as src/client/narration/script.ts: '# Part', '## Heading', text."""
    parts = {}
    for block in re.split(r"(?m)^# ", path.read_text(encoding="utf-8"))[1:]:
        title, body = block.split("\n", 1)
        sections = [s.split("\n", 1) for s in re.split(r"(?m)^## ", body)[1:]]
        parts[PARTS[title.strip()]] = [(h.strip(), " ".join(t.split())) for h, t in sections]
    return parts


def output_path(script: str, part: str) -> Path:
    if script == "introduction":
        return AUDIO / "introduction/engineering-journey.mp3"
    name = "overview" if part == "overview" else "detailed-explanation"
    return AUDIO / "projects" / script / f"{name}.mp3"


class Speaker:
    def __init__(self, models: Path):
        self.kokoro = Kokoro(str(models / "kokoro-v1.0.onnx"), str(models / "voices-v1.0.bin"))
        self.words = json.loads((Path(__file__).parent / "pronunciation.json").read_text(encoding="utf-8"))

    def _pattern(self, terms):
        ordered = sorted(terms, key=len, reverse=True)
        return re.compile(r"(?<!\w)(" + "|".join(map(re.escape, ordered)) + r")(?!\w)")

    def phonemes(self, text: str) -> str:
        text = self._pattern(self.words["say"]).sub(lambda m: self.words["say"][m[1]], text)
        out = ""
        for piece in self._pattern(self.words["ipa"]).split(text):
            if piece in self.words["ipa"]:
                sound = self.words["ipa"][piece]
            elif re.search(r"\w", piece):
                sound = self.kokoro.tokenizer.phonemize(piece.strip(), VOICE["language"]).strip()
            else:
                sound = piece.strip()
            out += sound if not sound or re.match(r"[.,;:?!]", piece.strip()) else f" {sound}"
        return out.strip()

    def chunks(self, text: str) -> list[str]:
        """Whole sentences, joined while they fit, so the voice keeps a natural rhythm."""
        groups: list[str] = []
        for sentence in re.split(r"(?<=[.?!]) (?=[A-Z0-9])", text.replace("Dr. ", "Dr.\u00a0")):
            sound = self.phonemes(sentence.replace("\u00a0", " "))
            if len(sound) > 500:
                raise ValueError(f"Sentence too long to speak in one piece: {sentence}")
            if groups and len(groups[-1]) + len(sound) < MAX_PHONEMES:
                groups[-1] += " " + sound
            else:
                groups.append(sound)
        return groups

    def speak(self, sections) -> tuple[np.ndarray, int, list[float]]:
        audio, starts, rate, length = [], [], 24000, 0

        def add(samples):
            nonlocal length
            audio.append(samples)
            length += len(samples)

        for index, (_, text) in enumerate(sections):
            add(np.zeros(int(rate * (PAUSE_SECTIONS if index else 0.25)), np.float32))
            starts.append(round(length / rate, 2))
            for n, chunk in enumerate(self.chunks(text)):
                if n:
                    add(np.zeros(int(rate * PAUSE_SENTENCES), np.float32))
                samples, rate = self.kokoro.create(
                    chunk, voice=VOICE["voice"], speed=VOICE["speed"], lang=VOICE["language"], is_phonemes=True
                )
                per_symbol = len(samples) / rate / len(chunk)
                if not 0.035 < per_symbol < 0.12:
                    raise ValueError(f"Unusual speaking speed ({per_symbol:.3f}s per sound): {chunk}")
                add(np.asarray(samples, np.float32))
        add(np.zeros(int(rate * 0.5), np.float32))
        return np.concatenate(audio), rate, starts


def encode(samples: np.ndarray, rate: int, target: Path) -> None:
    target.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as folder:
        wav = Path(folder) / "speech.wav"
        sf.write(wav, samples, rate, subtype="PCM_16")
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
             "-ar", "24000", "-ac", "1", "-b:a", BITRATE, "-map_metadata", "-1", str(target)],
            check=True,
        )


def waveform(samples: np.ndarray) -> list[int]:
    level = np.array([np.sqrt(np.mean(p**2)) for p in np.array_split(samples, WAVEFORM_BARS)])
    level = (level - level.min()) / (level.max() - level.min())
    return [int(round(18 + 82 * v)) for v in level]


def main() -> None:
    args = argparse.ArgumentParser()
    args.add_argument("--models", type=Path, required=True)
    args.add_argument("tracks", nargs="*", help="for example trinetra/detailed; default is every changed track")
    options = args.parse_args()

    speaker = Speaker(options.models)
    old = json.loads(MANIFEST.read_text(encoding="utf-8"))["tracks"] if MANIFEST.exists() else {}
    tracks = {}
    for path in sorted(SCRIPTS.glob("*.md")):
        for part, sections in parse(path).items():
            track = f"{path.stem}/{part}"
            target = output_path(path.stem, part)
            script_hash = hashlib.sha256(json.dumps(sections, ensure_ascii=False).encode()).hexdigest()[:12]
            spoken = [[c for c in speaker.chunks(t)] for _, t in sections]
            speech_hash = hashlib.sha256(json.dumps([VOICE, BITRATE, spoken]).encode()).hexdigest()[:12]
            known = old.get(track)
            fresh = known and target.exists() and known["speech"] == speech_hash and known["script"] == script_hash
            if fresh and track not in options.tracks:
                tracks[track] = known
                continue
            samples, rate, starts = speaker.speak(sections)
            encode(samples, rate, target)
            data = target.read_bytes()
            tracks[track] = {
                "src": "/" + target.relative_to(ROOT / "public").as_posix(),
                "duration": round(len(samples) / rate, 2),
                "bytes": len(data),
                "version": hashlib.sha256(data).hexdigest()[:10],
                "script": script_hash,
                "speech": speech_hash,
                "starts": starts,
                "waveform": waveform(samples),
            }
            print(f"{track}: {tracks[track]['duration']}s, {len(data) // 1024} KB", flush=True)
            write_manifest({**old, **tracks})
    write_manifest(tracks)


def write_manifest(tracks: dict) -> None:
    text = json.dumps({"voice": VOICE, "tracks": tracks}, indent=2, ensure_ascii=False)
    text = re.sub(r"\[[^\[\]{}]*\]", lambda m: " ".join(m[0].split()), text)
    MANIFEST.write_text(text + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
