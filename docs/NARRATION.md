# Narration

Visitors can listen to an introduction and to an explanation of every project. The audio is made once and stored as MP3 files, so a visit costs nothing and needs no API key.

## Where things are

| Path | What it holds |
|---|---|
| `src/client/narration/scripts/*.md` | The scripts. Each one is both the spoken text and the transcript on the site |
| `scripts/narration/pronunciation.json` | How names and technical terms are spoken |
| `scripts/narration/generate.py` | Turns the scripts into audio |
| `src/client/narration/manifest.json` | Written by the generator: file, length, section times and waveform of each recording |
| `public/audio/` | The MP3 files |
| `src/client/narration/player.ts` | The one shared audio player |
| `src/client/components/narration/` | Player, transcript, small bottom player and Listen button |
| `src/worker/routes/audio.ts` | Serves audio in byte ranges, which seeking needs |

## Voice

| Setting | Value |
|---|---|
| Model | [Kokoro-82M v1.0](https://huggingface.co/hexgrad/Kokoro-82M), Apache-2.0, run on your own computer |
| Voice | `am_michael`, American English, chosen by the owner |
| Speed | 1.04 |
| Files | MP3, mono, 24 kHz, 48 kbit/s, evened out to about −17 LUFS |

It is a stock voice. It is not a copy of anyone's own voice, and the site says that the narrator is AI.

## Change a script

1. Edit the file in `src/client/narration/scripts/`. Keep `# Overview`, `# Detailed explanation` and the `## Heading` lines.
2. If it has a new name or abbreviation, add it to `pronunciation.json`.
3. Run the generator. It only remakes recordings that changed.
4. Run `npm test`. A test fails if a transcript no longer matches its recording.

A new project needs a script named after its slug. Projects without a script show no Listen button.

## Set up the generator

You need Python 3.10 to 3.14 and [FFmpeg](https://ffmpeg.org). Download `kokoro-v1.0.onnx` (326 MB) and `voices-v1.0.bin` (28 MB) from the [kokoro-onnx release](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0) into a folder outside this repository.

```powershell
python -m venv venv-narration
```

```powershell
.\venv-narration\Scripts\pip install -r scripts/narration/requirements.txt
```

```powershell
.\venv-narration\Scripts\python scripts/narration/generate.py --models C:\path\to\models
```

Add a name such as `trinetra/detailed` at the end to remake one recording.
