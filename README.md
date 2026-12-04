# Philosophy Videos: a free, local animation pipeline

Turn a short philosophy script into a finished **vertical animated video**, entirely on your own computer, with free tools and no API keys:

- 1080 × 1920
- 30 fps
- voiced, lip-synced, captioned and mastered

| Step | Tool |
|---|---|
| Voices | [Kokoro TTS](https://github.com/thewh1teagle/kokoro-onnx) (ONNX, runs on the CPU) |
| Lip-sync | [Rhubarb Lip Sync](https://github.com/DanielSWolf/rhubarb-lip-sync) |
| Animation and rendering | [Remotion](https://www.remotion.dev/) (React and SVG) |
| Mixing, loudness and checks | [ffmpeg](https://ffmpeg.org/) |

The repo contains the **code** for all of this:
- three hand-built SVG character rigs (a Philosopher, a Seeker and a Challenger) with poses, expressions, blinks, breathing, "line boil" and mouth shapes
- painterly backgrounds and props
- the scene compositions of two finished videos
- the Python tools that link the steps

It does **not** include the source texts, scripts, character art, music or rendered videos (see [What is not included](#what-is-not-included)).

```
lines.json ──► generate_voice.py ──► audio/*.wav ──► Rhubarb ──► lipsync/*.json
   │                                    │                              │
   └───────────── build_timeline.py ◄───┴──────────────────────────────┘
                        │
                        ▼
           timeline.json + subtitles.srt ──► VideoNN.tsx (Remotion) ──► render ──► ffmpeg loudnorm ──► final .mp4
```

---

## 1. Requirements

| Tool | Version used | Notes |
|---|---|---|
| Node.js | 18 or later (tested with 26) | For Remotion. `npm install` also downloads a headless Chrome on the first render. |
| Python | 3.10 or later (tested with 3.12) | For the voice and timeline tools |
| ffmpeg / ffprobe | 6 or later (tested with 9.0.2) | Must be on `PATH`. On Windows: `winget install Gyan.FFmpeg.Essentials` |
| Rhubarb Lip Sync | 1.14.0 | [Releases](https://github.com/DanielSWolf/rhubarb-lip-sync/releases). Unzip it and put `rhubarb` on `PATH` |
| Kokoro model files | v1.0 | `kokoro-v1.0.int8.onnx` (about 92 MB) and `voices-v1.0.bin` (about 28 MB) |

## 2. Setup

```bash
git clone https://github.com/sanjayagihanmadusanka/philosophy-videos.git
cd philosophy-videos

# Python tools
python -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r tools/requirements.txt

# Kokoro model files go in models/
mkdir -p models
curl -L -o models/kokoro-v1.0.int8.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.int8.onnx
curl -L -o models/voices-v1.0.bin       https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin

# Remotion
cd remotion && npm install && cd ..
```

Check that everything runs:

```bash
ffmpeg -version && rhubarb --version
python tools/voice_audition.py --voices bm_george      # writes voice-tests/*.wav
cd remotion && npx remotion studio                      # opens the preview UI in your browser
```

`voice_audition.py` reads the same test line with several voices, which helps when choosing a cast. The project uses British male voices, so the default line and voice list are tuned for those.

## 3. Repository layout

```
tools/
  generate_voice.py        lines.json -> one WAV per line (+ durations.json, segments.json, Rhubarb dialogue files)
  build_timeline.py        audio + lip-sync + lines.json -> remotion/src/videos/<dir>/timeline.json + subtitles.srt
  qa_frames.py             contact sheet of the middle frame of every scene, with safe-zone guides
  voice_audition.py        compare voices on one test line
  build_timeline_v08.py    older, video-specific timeline builder (kept for video 08)
  requirements.txt
remotion/src/
  rig/                     character rigs: Philosopher, Seeker, Challenger, extras; palette; geometry helpers
  backgrounds/             Backgrounds.tsx (cave, hillside, bedroom), Harbour.tsx (harbour, ship, photo)
  videos/shared.tsx        reusable pieces: placement, camera, lip-sync/blink helpers, captions, end card, soundtrack
  videos/v08/, v10/        two finished videos (scene code + timeline.json)
  compositions/            rig sheets and a lip-sync test
  Root.tsx                 registers every composition and still
```

Your own working folders sit next to these and are git-ignored: `videos/<ID>/`, `music/`, `models/`, `voice-tests/` and `remotion/public/`.

## 4. Making a video

The examples use a video ID of `11-my-topic` and a Remotion folder of `v11`.

### 4.1 Write `videos/11-my-topic/lines.json`

This one file drives the voice, the subtitles and the scene timing.

```json
{
  "video": "11-my-topic",
  "remotion_dir": "v11",
  "voices": { "P": "bm_george", "S": "bm_daniel", "C": "bm_lewis" },
  "timing": { "lead": 0.3, "gap": 0.15, "hold": 1.0, "end_card": 1.8 },
  "lines": [
    { "n": 1, "who": "P", "speed": 0.88, "cap": "hook",
      "segments": ["What if you could only keep one thing?", 0.35, "Which would it be?"],
      "subs": ["What if you could only", "keep one thing?", "Which would it be?"] },
    { "n": 2, "who": "S", "speed": 0.95, "gap_before": 0.15,
      "segments": ["That's easy. My phone."] }
  ],
  "scenes": [ { "id": "Sc1", "at": [1, 0] }, { "id": "Sc2", "at": [2, 0] }, { "id": "End" } ]
}
```

| Field | Meaning |
|---|---|
| `who` | Speaker key in `voices` (P = Philosopher, S = Seeker, C = Challenger) |
| `segments` | Text pieces with pause lengths (in seconds) between them |
| `speed` | Kokoro speed. Keep it between 0.85 and 1.1 |
| `cap` | Caption kind: `sub` (default), `hook`, `quote`, `final` or `none` |
| `subs` | Subtitle chunks of at most about 6 words. Together they must match the spoken words exactly. If you leave this out, the text is split automatically |
| `gap_before` | Extra silence before the line, for example at a scene change |
| `scenes` | Each scene starts 0.15 s before the given `[line, segment]` (segment index counts text segments from 0). `End` is the end card |

For a 60–90 s video, aim for about 150 spoken words per minute.

### 4.2 Generate the voices and lip-sync

```bash
python tools/generate_voice.py videos/11-my-topic/lines.json      # add --only 3 7 to redo some lines
for f in videos/11-my-topic/audio/L*.wav; do
  n=$(basename "$f" | cut -c2-3)
  rhubarb -q -f json --dialogFile videos/11-my-topic/lipsync/L$n.txt -o videos/11-my-topic/lipsync/L$n.json "$f"
done
python tools/build_timeline.py videos/11-my-topic
```

`build_timeline.py` does four things:
- prints the total length and the length of each scene
- writes `remotion/src/videos/v11/timeline.json`
- writes `videos/11-my-topic/subtitles.srt`
- copies the voice WAVs to `remotion/public/v11/`

If the total runs over your target, tighten `timing`, the `gap_before` values or the script, then run it again.

### 4.3 Build the scenes

1. Copy `remotion/src/videos/v10/Video10.tsx` to `v11/Video11.tsx` and register it in `Root.tsx`:

   ```tsx
   <Composition id="Video11" component={Video11} durationInFrames={V11_FRAMES} fps={30} width={1080} height={1920} />
   ```

2. Write one component per scene ID. Each scene receives the global time `t`, the time inside the scene `ts`, the scene length `d` and the `frame` number. Use these helpers from `videos/shared.tsx`:

   | Helper | What it does |
   |---|---|
   | `At` | Places a rig. All rigs share a 600 × 1000 unit space with the feet at y ≈ 985 |
   | `Camera` | Gentle push, pull and pan |
   | `timelineTools(TL).cueOf(who, t)` | The current mouth shape, passed to a rig's `mouthCue` |
   | `blinkAt`, `boilOf` | Blinks and line boil |
   | `Subtitles`, `HookText`, `QuoteCard`, `FinalCaption`, `EndCard` | Captions. All stay inside the platform safe zone: below the top 15% and above the bottom 20% |
   | `SoundTrack` | Voice lines, a music bed ducked under speech, and sound effects |

3. Put the music and sound effects in `remotion/public/v11/` and reference them as `"v11/<file>"`.

**Poses and expressions available:**

| Character | Poses | Expressions |
|---|---|---|
| Philosopher | P1 thinking · P2 explaining · P3 holding scroll · P4 arms crossed · P5 seated · P6 walking (profile) · P7 pointing · P8 reading · P9 meditating | E1–E6 |
| Seeker | S1 asking · S2 worried · S3 shielding eyes · S4 stumbling · S5 wonder · S6 holding phone | SE1–SE6 |
| Challenger | C1 standing, arms crossed · C2 seated, shackled · C3 seated, turning | CE1–CE4 |

You can make a new pose by passing new joint positions (`L` / `R` arms with `elbow`, `wrist` and `hand`) to the same rig. Video 10 does this for the Seeker holding a photo.

**Backgrounds:** `BgCaveWall`, `BgCaveInterior`, `BgCaveLedge`, `BgCaveAscent`, `BgHillside`, `BgBedroom` (night, predawn or sunrise) and `BgHarbour` (day, sunset or night). Props: `Fire`, `Ship`, `Photo`, `Prisoner`, `Carrier`, `WallShadows`.

### 4.4 Preview, check and render

```bash
cd remotion
npx remotion render src/index.ts Video11 ../videos/11-my-topic/preview/preview.mp4 --scale=0.5
cd ..
python tools/qa_frames.py videos/11-my-topic/preview/preview.mp4 remotion/src/videos/v11/timeline.json videos/11-my-topic/preview/qa.png
```

Look at the contact sheet. The red lines mark the caption safe zone. Fix problems, re-render, then do the full-resolution render:

```bash
cd remotion && npx remotion render src/index.ts Video11 ../videos/11-my-topic/final/_mix.mp4 && cd ..
```

### 4.5 Master the loudness

Social platforms expect about −14 LUFS. Run two-pass `loudnorm`. First, measure:

```bash
ffmpeg -i _mix.mp4 -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null -
```

Then apply it, copying the measured values from the JSON output into the filter:

```bash
ffmpeg -i _mix.mp4 -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=<input_i>:measured_TP=<input_tp>:measured_LRA=<input_lra>:measured_thresh=<input_thresh>:offset=<target_offset>:linear=true" \
  -c:a aac -b:a 192k -ar 48000 -movflags +faststart final.mp4

ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate -show_entries format=duration final.mp4
```

For a thumbnail, render a caption-free still:

```bash
npx remotion still src/index.ts Video10 thumb.png --frame=1710 --props='{"captions":false}'
```

Then add a title in any image editor (or with Pillow).

### 4.6 Mix guidelines

- Keep music about 15–20 dB under the voice. Measure a track with `ffmpeg -i track.mp3 -af ebur128 -f null -`, then set the `duck` gain to match.
- Keep sound effects low.
- Use only music you are licensed to use. Credit CC BY tracks in the video description.

## 5. What is not included

These stay out of the public repo (see `.gitignore`):

- **Source texts and originals** (`sources_pdf/`, `sources_md/`). Some are copyrighted; others are public-domain ebooks you can download yourself.
- **Project docs:** the master prompt, the run template, the character bible and the rig manifests.
- **Per-video packages** (`videos/`): scripts, storyboards, accuracy checks, audio, lip-sync files and renders.
- **Media:** music (Kevin MacLeod tracks from incompetech.com, CC BY 4.0, used in the two example videos), background previews and the character concept art.

So `Video08` and `Video10` won't render until their audio is back: regenerate the voices (write a `lines.json` and run section 4.2), then add music and sound effects to `remotion/public/v08/` or `v10/` under the file names the code uses. The SVG drawings and animation are all in the code.

## 6. Licences of the tools

| Tool | Licence |
|---|---|
| Remotion | Has its own licence: free for individuals and small teams; larger companies need a company licence. See [remotion.dev/license](https://www.remotion.dev/license) |
| Kokoro-82M | Apache 2.0 |
| kokoro-onnx | MIT |
| Rhubarb Lip Sync | MIT |
| ffmpeg | LGPL/GPL, depending on the build |
