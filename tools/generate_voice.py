"""Generate one WAV per script line with Kokoro (ONNX), using the fixed voice registry.

Usage: python tools/generate_voice.py videos/<ID>/lines.json [--only 3 7]
lines.json: {"voices": {"P": "bm_george", ...}, "lines": [{"n", "who", "speed", "segments": [text | pause_seconds, ...]}]}
Writes videos/<ID>/audio/L##_<who>.wav (24 kHz mono), videos/<ID>/audio/durations.json and
videos/<ID>/audio/segments.json (start/end seconds of every text segment inside each line).
Also writes videos/<ID>/lipsync/L##.txt (the spoken text, for Rhubarb's --dialogFile).
"""
import argparse, json
from pathlib import Path
import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parent.parent
TAIL = 0.12  # seconds of silence after each line

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("lines")
    ap.add_argument("--only", nargs="*", type=int)
    a = ap.parse_args()
    spec_path = Path(a.lines)
    spec = json.loads(spec_path.read_text(encoding="utf-8"))
    vdir = spec_path.parent
    (vdir / "audio").mkdir(exist_ok=True); (vdir / "lipsync").mkdir(exist_ok=True)
    k = Kokoro(str(ROOT / "models" / "kokoro-v1.0.int8.onnx"), str(ROOT / "models" / "voices-v1.0.bin"))
    dur_path = vdir / "audio" / "durations.json"
    durs = json.loads(dur_path.read_text()) if dur_path.exists() else {}
    seg_path = vdir / "audio" / "segments.json"
    segs = json.loads(seg_path.read_text()) if seg_path.exists() else {}
    for ln in spec["lines"]:
        if a.only and ln["n"] not in a.only:
            continue
        voice = spec["voices"][ln["who"]]
        lang = "en-gb" if voice.startswith("b") else "en-us"
        parts, sr, text, spans, pos = [], 24000, [], [], 0
        for seg in ln["segments"]:
            if isinstance(seg, (int, float)):
                parts.append(np.zeros(int(seg * sr), dtype=np.float32)); pos += int(seg * sr)
            else:
                s, sr = k.create(seg, voice=voice, speed=ln["speed"], lang=lang)
                parts.append(s.astype(np.float32)); text.append(seg)
                spans.append([round(pos / sr, 3), round((pos + len(s)) / sr, 3)]); pos += len(s)
        parts.append(np.zeros(int(TAIL * sr), dtype=np.float32))
        audio = np.concatenate(parts)
        name = f"L{ln['n']:02d}_{ln['who']}"
        sf.write(vdir / "audio" / f"{name}.wav", audio, sr, subtype="PCM_16")
        (vdir / "lipsync" / f"L{ln['n']:02d}.txt").write_text(" ".join(text), encoding="utf-8")
        durs[name] = round(len(audio) / sr, 3); segs[name] = spans
        print(f"{name}: {durs[name]:.2f} s  ({voice}, speed {ln['speed']})")
    dur_path.write_text(json.dumps(durs, indent=1), encoding="utf-8")
    seg_path.write_text(json.dumps(segs, indent=1), encoding="utf-8")
    print("TOTAL speech:", round(sum(durs.values()), 2), "s")

if __name__ == "__main__":
    main()
