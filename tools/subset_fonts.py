#!/usr/bin/env python3
"""Rebuild the web-font subsets in fonts/ from the fonts installed on this Mac.

Run this again whenever text on the pages changes, otherwise new characters
fall back to another font.  Needs fontTools + brotli:
    python3 -m venv .venv && .venv/bin/pip install fonttools brotli
    .venv/bin/python tools/subset_fonts.py
"""
import html
import re
import string
from pathlib import Path

from fontTools import subset

ROOT = Path(__file__).resolve().parent.parent
FONTS = Path.home() / "Library/Fonts"


def page_text(path):
    t = (ROOT / path).read_text(encoding="utf-8")
    t = re.sub(r"<(script|style)[^>]*>.*?</\1>", "", t, flags=re.S)
    t = re.sub(r"<[^>]+>", "", t)
    return html.unescape(t)


def build(src, out, text, keep_names=False):
    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = ["*"]
    if keep_names:
        opts.name_IDs = ["*"]  # keep copyright / license strings
    font = subset.load_font(str(FONTS / src), opts)
    s = subset.Subsetter(opts)
    s.populate(text="".join(sorted(set(text))))
    s.subset(font)
    subset.save_font(font, str(ROOT / "fonts" / out), opts)
    print(f"fonts/{out}: {(ROOT / 'fonts' / out).stat().st_size // 1024} KB")


# Japanese body text: Gen Interface JP Display (SIL OFL 1.1)
ja = page_text("jp/index_jp.html") + string.printable + "　、。・「」（）！？：／—–…“”‘’"
build("GenInterfaceJPDisplay-Regular.ttf", "gen-interface-jp-display-regular.woff2", ja, keep_names=True)
build("GenInterfaceJPDisplay-Bold.ttf", "gen-interface-jp-display-bold.woff2", ja, keep_names=True)

# Japanese name, section headings and sub-section headings (h4): JF Dot jiskan24
headings = []
for page in ("jp/index_jp.html", "index.html"):
    src = (ROOT / page).read_text()
    headings += re.findall(r'class="(?:section-title|mv-name)">([^<]*)<', src)
    # h4s may contain tags such as <br>: drop them and keep the text
    headings += [html.unescape(re.sub(r"<[^>]+>", "", h)) for h in re.findall(r"<h4[^>]*>(.*?)</h4>", src, re.S)]
# Japanese kaomoji used by the ":(" face in js/script.js (every non-ASCII character there)
headings += [c for c in (ROOT / "js/script.js").read_text() if ord(c) > 127]
# no space glyph: the gap in the name falls back to the body font, which looks better
build("JF-Dot-jiskan24.ttf", "jf-dot-jiskan24-subset.woff2",
      "".join(headings).replace(" ", "") + string.ascii_letters + string.digits + string.punctuation + "—↗©", keep_names=True)

# Bust browser caches: point style.css at the new files via ?v=<hash>
import hashlib
css = ROOT / "style.css"
text = css.read_text(encoding="utf-8")
for f in sorted((ROOT / "fonts").glob("*.woff2")):
    h = hashlib.sha1(f.read_bytes()).hexdigest()[:8]
    text = re.sub(rf"fonts/{re.escape(f.name)}(\?v=[\w]+)?", f"fonts/{f.name}?v={h}", text)
css.write_text(encoding="utf-8", data=text)
print("style.css font URLs updated")
