"""Build remotion/src/videos/<remotion_dir>/timeline.json (and videos/<ID>/subtitles.srt) from a video's
lines.json, the real Kokoro audio (audio/durations.json + audio/segments.json) and the Rhubarb cues.

Usage: python tools/build_timeline.py videos/<ID>

lines.json keys used here (besides the voice keys used by generate_voice.py):
  "remotion_dir": "v10"                      folder under remotion/src/videos/ and remotion/public/
  "timing": {"lead", "gap", "hold", "end_card"}   seconds (defaults 0.3 / 0.15 / 1.0 / 1.8)
  lines[].gap_before                          extra silence before this line (scene changes)
  lines[].cap  "sub" | "hook" | "quote" | "final" | "none"   caption kind (default "sub")
  lines[].subs ["chunk", ...]                 subtitle chunks (<= ~6 words); default = automatic split
  "scenes": [{"id": "Sc1", "at": [line, segment]}, ..., {"id": "End"}]
            a scene starts 0.15 s before the given text segment (0-based) of that line; "End" is the end card.
Caption timing: words are spread over each text segment in proportion to their length, so a chunk
starts when its first word is spoken and ends when its last word ends.
"""
import json, re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
V = ROOT / sys.argv[1] if not Path(sys.argv[1]).is_absolute() else Path(sys.argv[1])
spec = json.loads((V / "lines.json").read_text(encoding="utf-8"))
durs = json.loads((V / "audio" / "durations.json").read_text())
segs = json.loads((V / "audio" / "segments.json").read_text())
rd = spec["remotion_dir"]
tm = {"lead": 0.3, "gap": 0.15, "hold": 1.0, "end_card": 1.8, **spec.get("timing", {})}
PRE = 0.15

norm = lambda s: re.sub(r"[^a-z0-9']", "", s.lower().replace("’", "'"))
def words(s): return [w for w in re.split(r"\s+", s.replace("…", "… ").strip()) if norm(w)]

def auto_chunks(text, n=6):
    ws = words(text); out = []
    while ws:
        k = len(ws) if len(ws) <= n else min(n, max(3, len(ws) // ((len(ws) + n - 1) // n)))
        out.append(" ".join(ws[:k])); ws = ws[k:]
    return out

lines, caps, t = [], [], tm["lead"]
for ln in spec["lines"]:
    n = ln["n"]; name = f"L{n:02d}_{ln['who']}"
    t += ln.get("gap_before", 0)
    cues = json.loads((V / "lipsync" / f"L{n:02d}.json").read_text())["mouthCues"]
    texts = [s for s in ln["segments"] if isinstance(s, str)]
    spans = segs[name]; assert len(spans) == len(texts), name
    lines.append({"n": n, "who": ln["who"], "file": f"{rd}/{name}.wav", "start": round(t, 3), "dur": durs[name],
                  "segs": [[round(t + a, 3), round(t + b, 3)] for a, b in spans],
                  "cues": [[round(c["start"], 3), round(c["end"], 3), c["value"]] for c in cues]})
    # word timings
    wt = []
    for txt, (a, b) in zip(texts, spans):
        ws = words(txt); L = [len(norm(w)) + 2 for w in ws]; tot = sum(L); x = t + a
        for w, l in zip(ws, L):
            d = (b - a) * l / tot; wt.append((w, x, x + d)); x += d
    kind = ln.get("cap", "sub")
    chunks = ln.get("subs") or auto_chunks(" ".join(texts))
    i = 0
    for c in chunks:
        k = len(words(c)); seg = wt[i:i + k]
        assert [norm(w) for w in words(c)] == [norm(w) for w, _, _ in seg], (n, c, [w for w, _, _ in seg])
        caps.append({"n": n, "start": round(seg[0][1], 3), "end": round(seg[-1][2], 3), "text": c, "kind": kind}); i += k
    assert i == len(wt), (n, "subs do not cover the line")
    t += durs[name] + tm["gap"]
speech_end = t - tm["gap"]
story_end = speech_end + tm["hold"]
total = story_end + tm["end_card"]

L = {l["n"]: l for l in lines}
starts = []
for s in spec["scenes"]:
    if s["id"] == "End": starts.append(("End", story_end)); continue
    n, k = s["at"]
    starts.append((s["id"], 0 if not starts else L[n]["segs"][k][0] - PRE))
scenes = [{"id": a, "start": round(x, 3), "end": round(starts[i + 1][1] if i + 1 < len(starts) else total, 3)} for i, (a, x) in enumerate(starts)]

out = {"fps": 30, "total": round(total, 3), "lines": lines, "scenes": scenes, "captions": caps}
dst = ROOT / "remotion" / "src" / "videos" / rd / "timeline.json"
dst.parent.mkdir(parents=True, exist_ok=True)
dst.write_text(json.dumps(out, indent=1), encoding="utf-8")
# copy the voice lines to remotion/public/<remotion_dir>/ so <Audio src={staticFile(...)}> finds them
pub = ROOT / "remotion" / "public" / rd
pub.mkdir(parents=True, exist_ok=True)
for l in lines:
    shutil.copy2(V / "audio" / Path(l["file"]).name, pub / Path(l["file"]).name)

def ts(x):
    ms = int(round(x * 1000)); return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"
srt = [f"{i}\n{ts(c['start'])} --> {ts(max(c['end'], c['start'] + 0.6))}\n{c['text']}\n" for i, c in enumerate(caps, 1)]
(V / "subtitles.srt").write_text("\n".join(srt), encoding="utf-8")
print(f"total {total:.2f} s (speech {speech_end:.2f}); " + " ".join(f"{s['id']}:{s['end'] - s['start']:.1f}" for s in scenes))
print(f"{len(caps)} captions -> {dst.relative_to(ROOT)} and subtitles.srt")
