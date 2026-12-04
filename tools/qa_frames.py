"""Extract a frame from the middle of every scene of a render into a labelled contact sheet."""
import json, os, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw

FF = os.environ.get("FFMPEG", "ffmpeg")  # ffmpeg on PATH, or set FFMPEG to its full path
video, timeline, out = sys.argv[1], sys.argv[2], sys.argv[3]
at = [float(x) for x in sys.argv[4:]]  # optional extra timestamps
tl = json.load(open(timeline, encoding="utf-8"))
shots = [(s["id"], (s["start"] + s["end"]) / 2) for s in tl["scenes"]] + [(f"t{x}", x) for x in at]
tmp = Path(out).parent
cells = []
for name, ts in shots:
    f = tmp / f"_qa_{name}.png"
    subprocess.run([FF, "-v", "error", "-y", "-ss", f"{ts:.2f}", "-i", video, "-frames:v", "1", str(f)], check=True)
    im = Image.open(f).convert("RGB").resize((270, 480)); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 270, 22), fill=(0, 0, 0)); d.text((5, 4), f"{name} @ {ts:.1f}s", fill=(255, 255, 0))
    # safe-zone guides: top 15%, bottom 20%
    d.line((0, 72, 270, 72), fill=(255, 0, 0)); d.line((0, 384, 270, 384), fill=(255, 0, 0))
    cells.append(im); f.unlink()
cols = 5
sheet = Image.new("RGB", (cols * 270, ((len(cells) + cols - 1) // cols) * 480), "white")
for i, im in enumerate(cells): sheet.paste(im, ((i % cols) * 270, (i // cols) * 480))
sheet.save(out); print("saved", out, len(cells), "frames")
