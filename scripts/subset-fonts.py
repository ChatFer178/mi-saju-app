"""Extract only the CJK text used by the UI and generate the seal icon."""
import os
from pathlib import Path
import re
import subprocess

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTCollection

root = Path(__file__).resolve().parents[1]
font_path = Path(os.environ.get(
    "MI_SAJU_CJK_SOURCE", "/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc"
))
collection = TTCollection(font_path)
index, font = next(
    (index, font) for index, font in enumerate(collection.fonts)
    if font["name"].getDebugName(1) == "Noto Serif CJK KR"
)
def cjk_text(path):
    source = path.read_text(encoding="utf-8")
    source = re.sub(r"/\*.*?\*/|^[ \t]*//[^\n]*", "", source, flags=re.DOTALL | re.MULTILINE)
    return re.findall(r"[\u3400-\u9fff\uac00-\ud7a3]", source)


glyphs = sorted({
    char for path in (root / "src").rglob("*")
    if path.suffix in {".ts", ".tsx"} and not path.name.endswith(".test.ts")
    for char in cjk_text(path)
})
cmap = font.getBestCmap()
missing = [char for char in glyphs if ord(char) not in cmap]
if missing:
    raise ValueError(f"Missing glyphs: {missing}")

output = root / "src/assets/fonts/mi-saju-cjk.woff2"
output.parent.mkdir(parents=True, exist_ok=True)
subprocess.run([
    "pyftsubset", str(font_path), f"--font-number={index}", "--flavor=woff2",
    f"--text={''.join(glyphs)}", f"--output-file={output}",
], check=True)

glyph_set = font.getGlyphSet()
paths = []
for char, offset in [("四", 0), ("柱", 1000)]:
    pen = SVGPathPen(glyph_set)
    glyph_set[cmap[ord(char)]].draw(pen)
    paths.append(f'<path transform="translate({offset} 0)" d="{pen.getCommands()}"/>')
svg = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img">\n'
    '<title>Mi Saju · 四柱</title>\n'
    '<rect x="2" y="2" width="60" height="60" rx="5" fill="#f8efe1" stroke="#9b3d28" stroke-width="3"/>\n'
    f'<g fill="#9b3d28" transform="translate(7 41) scale(.025 -.025)">{"".join(paths)}</g>\n'
    '</svg>\n'
)
(root / "public/favicon.svg").write_text(svg, encoding="utf-8")
