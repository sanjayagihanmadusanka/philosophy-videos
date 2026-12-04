"""Build remotion/src/videos/v08/timeline.json from the real audio, Rhubarb cues and subtitle chunks."""
import json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
V = ROOT / "videos" / "08-shadows-on-the-wall"
OUT = ROOT / "remotion" / "src" / "videos" / "v08" / "timeline.json"
spec = json.loads((V / "lines.json").read_text(encoding="utf-8"))
durs = json.loads((V / "audio" / "durations.json").read_text())

LEAD = 0.3            # voice starts after the hook text appears
GAP = 0.15              # silence between lines
SCENE_GAP = {3: 0.15, 4: 0.15, 9: 0.15, 10: 0.15, 12: 0.15, 14: 0.15}  # extra air before these lines (scene changes)
HOLD = 1.0             # hold after the final line
END_CARD = 1.8

lines, t = [], LEAD
for ln in spec["lines"]:
    n = ln["n"]; name = f"L{n:02d}_{ln['who']}"
    t += SCENE_GAP.get(n, 0)
    cues = json.loads((V / "lipsync" / f"L{n:02d}.json").read_text())["mouthCues"]
    lines.append({"n": n, "who": ln["who"], "file": f"v08/{name}.wav", "start": round(t, 3), "dur": durs[name],
                  "cues": [[round(c["start"], 3), round(c["end"], 3), c["value"]] for c in cues]})
    t += durs[name] + GAP
speech_end = t - GAP
total = speech_end + HOLD + END_CARD

L = {l["n"]: l for l in lines}
# split line 9 at its two inserted pauses (silent X cues of >= 0.18 s inside the line)
# segment boundaries of line 9, measured from its Rhubarb silent cues (see production-notes.md):
# "…dazzles him." ends at 7.43 s, "…slowly adjust:" ends at 11.36 s
p1, p2 = 7.43, 11.36
s9 = L[9]["start"]

def ends(n): return L[n]["start"] + L[n]["dur"]
scenes = [
    ("Sc1", 0, ends(1) + 0.1), ("Sc2", ends(1) + 0.1, L[4]["start"] - 0.15), ("Sc3", L[4]["start"] - 0.15, L[5]["start"] - 0.15),
    ("Sc4", L[5]["start"] - 0.15, L[6]["start"] - 0.1), ("Sc5", L[6]["start"] - 0.1, L[8]["start"] - 0.1), ("Sc6", L[8]["start"] - 0.1, s9 - 0.1),
    ("Sc7a", s9 - 0.1, s9 + p1 + 0.15), ("Sc7b", s9 + p1 + 0.15, s9 + p2 + 0.1), ("Sc7c", s9 + p2 + 0.1, L[10]["start"] - 0.15),
    ("Sc8", L[10]["start"] - 0.15, L[12]["start"] - 0.15), ("Sc9", L[12]["start"] - 0.15, L[14]["start"] - 0.12),
    ("Sc10", L[14]["start"] - 0.12, speech_end + HOLD), ("End", speech_end + HOLD, total),
]

# subtitle chunks (approved text, at most 6 words) re-timed proportionally inside each line's audio
srt = (V / "subtitles.srt").read_text(encoding="utf-8")
chunks = re.findall(r"(?m)^\d+\n[\d:,]+ --> [\d:,]+\n(.+)$", srt)
per_line = [2, 2, 2, 6, 3, 2, 2, 2, 8, 2, 3, 1, 4, 4, 1]
assert sum(per_line) == len(chunks)
caps, i = [], 0
for ln, k in zip(lines, per_line):
    cs = chunks[i:i + k]; i += k
    w = [len(c.replace("…", " ").split()) for c in cs]
    t0, span = ln["start"], ln["dur"] - 0.12
    for c, wi in zip(cs, w):
        d = span * wi / sum(w)
        kind = "hook" if ln["n"] == 1 else "quote" if ln["n"] == 5 else "final" if ln["n"] == 15 else "sub"
        caps.append({"start": round(t0, 3), "end": round(t0 + d, 3), "text": c, "kind": kind}); t0 += d

out = {"fps": 30, "total": round(total, 3), "lines": lines, "scenes": [{"id": s, "start": round(a, 3), "end": round(b, 3)} for s, a, b in scenes], "captions": caps}
OUT.write_text(json.dumps(out, indent=1), encoding="utf-8")
print("total", round(total, 2), "s;", " ".join(f"{s}:{b - a:.1f}" for s, a, b in scenes))
