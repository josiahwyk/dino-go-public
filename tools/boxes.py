"""Rebuilds game/js/data/boxes.js: where the dinosaur sits inside each cut-out picture. Run after adding or changing art.
Needs Pillow. Usage: python3 tools/boxes.py"""
import json
from pathlib import Path
from PIL import Image

GAME = Path(__file__).resolve().parent.parent / "game"
out = (
    "// Where each picture's dinosaur sits inside its 512px square: [left, top, right, bottom] as fractions (made by tools/boxes.py).\n"
    "// The battle screen uses it to stand every dinosaur on the ground at a matching size.\nconst BOX = {\n"
)
for f in sorted((GAME / "dinos").glob("*.webp")):
    im = Image.open(f).convert("RGBA")
    l, t, r, b = im.getchannel("A").point(lambda a: 255 if a > 40 else 0).getbbox()
    w, h = im.size
    out += f'  "{f.stem}": {json.dumps([round(l / w, 3), round(t / h, 3), round(r / w, 3), round(b / h, 3)])},\n'
(GAME / "js/data/boxes.js").write_text(out + "};\n")
