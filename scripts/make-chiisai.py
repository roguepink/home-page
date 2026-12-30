#!/usr/bin/env python3
"""小さく見せる絵の 小さい版(幅390・<名前>_s.webp)を作り、src/lib/chiisai.ts の一覧に足す。
   使い方: ~/.local/venvs/ryokoshi/bin/python scripts/make-chiisai.py public/anime-30en/ep06_poster.jpg …(Pillow が要る)"""
import re, sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
TS = ROOT / "src/lib/chiisai.ts"
s = TS.read_text(encoding="utf8")
for a in sys.argv[1:]:
    f = Path(a).resolve()
    im = Image.open(f).convert("RGB")
    o = f.with_name(f.stem + "_s.webp")
    im.resize((390, round(im.height * 390 / im.width)), Image.LANCZOS).save(o, quality=80, method=6)
    key = "/" + str(f.relative_to(ROOT / "public"))
    s = re.sub(r'  "' + re.escape(key) + r'": \d+,\n', "", s)
    s = s.replace("= {\n", '= {\n  "%s": %d,\n' % (key, im.width), 1)
    print(key, f.stat().st_size // 1024, "KB →", o.stat().st_size // 1024, "KB")
TS.write_text(s, encoding="utf8")
