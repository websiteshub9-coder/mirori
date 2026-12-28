/**
 * Generate self-contained MIRORI wordmark SVG paths.
 * Selected typeface after exploration: Archivo Black — heavy geometric
 * grotesque with compact proportions and a strong R diagonal, closest among
 * available open fonts to the supplied raster reference (not claimed as exact).
 *
 * Usage: node scripts/generate-wordmark.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import opentype from "opentype.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const text = "MIRORI";
const fontSize = 120;
const trackingEm = -28; // tighten letter spacing for blockier wordmark

const fontPath = path.join(__dirname, "tmp-fonts", "ArchivoBlack-Regular.ttf");
const buf = fs.readFileSync(fontPath);
const font = opentype.parse(
  buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength),
);

const tracking = trackingEm * (fontSize / 1000);
const padX = 2;
const padTop = 4;
const padBottom = 2;

const scale = fontSize / font.unitsPerEm;
const ascent = font.ascender * scale;
const descent = Math.abs(font.descender) * scale;

let x = padX;
const pathParts = [];
for (const ch of text) {
  const glyph = font.charToGlyph(ch);
  const glyphPath = glyph.getPath(x, ascent + padTop, fontSize);
  pathParts.push(glyphPath.toPathData(2));
  x += glyph.advanceWidth * scale + tracking;
}

const contentWidth = x - tracking - padX;
const vbW = Math.ceil(contentWidth + padX * 2);
const vbH = Math.ceil(ascent + descent + padTop + padBottom);
const d = pathParts.join(" ");

// Brand palette, left to right: turquoise, vivid sky, Chefchaouen blue, neon blue.
const gradient = `<defs>
    <linearGradient id="mirori-gradient" gradientUnits="userSpaceOnUse" x1="9" y1="0" x2="472" y2="0">
      <stop offset="0" stop-color="#40E0D0"/>
      <stop offset="0.33" stop-color="#59D2FE"/>
      <stop offset="0.66" stop-color="#4A8FE7"/>
      <stop offset="1" stop-color="#4665F0"/>
    </linearGradient>
  </defs>
  `;

function writeSvg(fill, outFile, defs = "") {
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vbW} ${vbH}" fill="${fill}" role="img" aria-label="Mirori">
  <title>Mirori</title>
  ${defs}<path d="${d}"/>
</svg>
`;
  fs.writeFileSync(outFile, svg, "utf8");
  console.log("Wrote", path.relative(root, outFile), `(${vbW}×${vbH})`);
}

const brandDir = path.join(root, "public", "brand");
fs.mkdirSync(brandDir, { recursive: true });
writeSvg("url(#mirori-gradient)", path.join(brandDir, "mirori-wordmark.svg"), gradient);
writeSvg("#FFFFFF", path.join(brandDir, "mirori-wordmark-light.svg"));

console.log("Font: Archivo Black | trackingEm:", trackingEm);
console.log("Width:", vbW, "Height:", vbH);
