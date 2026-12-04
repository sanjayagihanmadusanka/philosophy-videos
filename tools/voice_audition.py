"""Generate the same test line with several Kokoro (ONNX) voices for side-by-side listening.

Usage:
    python tools/voice_audition.py                     # default line and voices
    python tools/voice_audition.py --speed 0.95 --voices bm_george am_michael

Outputs one WAV per voice in voice-tests/ (git-ignored), plus index.txt with durations.
Model files are read from models/ (git-ignored): kokoro-v1.0.int8.onnx and voices-v1.0.bin.
"""
import argparse
import time
from pathlib import Path

import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parent.parent
MODEL = ROOT / "models" / "kokoro-v1.0.int8.onnx"
VOICES = ROOT / "models" / "voices-v1.0.bin"
OUT = ROOT / "voice-tests"

DEFAULT_LINE = ("For Plato, education isn't putting sight into blind eyes. "
                "It's turning the whole soul toward the light.")
# British male voices (all four in Kokoro v1.0) + the three top-graded American male voices (VOICES.md: C+)
DEFAULT_VOICES = ["bm_george", "bm_fable", "bm_lewis", "bm_daniel", "am_fenrir", "am_michael", "am_puck"]


def lang_for(voice: str) -> str:
    return "en-gb" if voice.startswith("b") else "en-us"


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--line", default=DEFAULT_LINE)
    ap.add_argument("--voices", nargs="+", default=DEFAULT_VOICES)
    ap.add_argument("--speed", type=float, default=1.0)
    a = ap.parse_args()

    OUT.mkdir(exist_ok=True)
    kokoro = Kokoro(str(MODEL), str(VOICES))
    rows = []
    for i, v in enumerate(a.voices, 1):
        t0 = time.time()
        samples, sr = kokoro.create(a.line, voice=v, speed=a.speed, lang=lang_for(v))
        path = OUT / f"{i:02d}_{v}.wav"
        sf.write(path, samples, sr)
        rows.append(f"{path.name}\t{len(samples) / sr:.2f} s\tlang={lang_for(v)}\tspeed={a.speed}\t(generated in {time.time() - t0:.1f} s)")
        print(rows[-1])
    (OUT / "index.txt").write_text(f"Line: {a.line}\n\n" + "\n".join(rows) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
