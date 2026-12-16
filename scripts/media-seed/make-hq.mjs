/**
 * Converts the full-resolution PNG originals (1728×2304) into web masters.
 *
 *   node scripts/media-seed/make-hq.mjs "C:\Users\you\Downloads"
 *
 * No resampling and no sharpening: pixels are kept as supplied and only
 * re-encoded as high-quality 4:4:4 JPEG (PNG originals are ~8 MB each).
 * Each PNG is verified against the earlier 768×1024 copy (downscaled) so a
 * wrong file can never be swapped in silently.
 *
 * `sharp` is resolved through Next.js (a dependency of `next`).
 */
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";

import {
  ORIGINALS_DIR,
  PHOTOGRAPHY_DIR,
  servicePhotography,
} from "./service-photography.manifest.mjs";

const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve("next/package.json"))("sharp");

const sourceDir = process.argv[2];
if (!sourceDir) {
  console.error('Usage: node scripts/media-seed/make-hq.mjs "<folder with the PNG originals>"');
  process.exit(1);
}

/** Download names, in the order the photos were supplied. */
const PNG_NAMES = {
  "360-photo-booth": "clean_by_devriq_tools_Generated_Image_58gnm58gnm58gnm5.png",
  "ai-photo-booth": "clean_by_devriq_tools_Generated_Image_58gnm58gnm58gnm5_(1).png",
  "wedding-photography": "clean_by_devriq_tools_Generated_Image_58gnm58gnm58gnm5_(2).png",
  "event-backdrop-equipment":
    "watermark-removed-Gemini_Generated_Image_58gnm58gnm58gnm5 (3).png",
};

async function rgb(input, width, height) {
  return sharp(input)
    .resize(width, height, { kernel: "lanczos3" })
    .removeAlpha()
    .raw()
    .toBuffer();
}

for (const entry of servicePhotography) {
  const png = resolve(sourceDir, PNG_NAMES[entry.key]);
  if (!existsSync(png)) throw new Error(`Missing PNG original: ${png}`);
  const reference = resolve(process.cwd(), ORIGINALS_DIR, entry.legacyFile);

  const meta = await sharp(png).metadata();
  const [a, b] = await Promise.all([rgb(png, 192, 256), rgb(reference, 192, 256)]);
  let sum = 0;
  for (let i = 0; i < a.length; i += 1) sum += (a[i] - b[i]) ** 2;
  const rmse = Math.sqrt(sum / a.length);
  if (rmse > 12) {
    throw new Error(`${PNG_NAMES[entry.key]} does not match ${entry.legacyFile} (RMSE ${rmse.toFixed(1)})`);
  }

  const target = resolve(process.cwd(), PHOTOGRAPHY_DIR, entry.file);
  const info = await sharp(png)
    .jpeg({ quality: 92, chromaSubsampling: "4:4:4", mozjpeg: true })
    .toFile(target);
  console.log(
    `${entry.file}: ${meta.width}x${meta.height} PNG -> ${info.width}x${info.height} JPEG ${Math.round(info.size / 1024)} KB (match RMSE ${rmse.toFixed(1)})`,
  );
}
