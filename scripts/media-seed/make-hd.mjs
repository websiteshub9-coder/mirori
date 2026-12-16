/**
 * Produces 1536×2048 ("HD") masters from the supplied 768×1024 photographs.
 *
 *   node scripts/media-seed/make-hd.mjs
 *
 * Lanczos3 2× resample + light unsharp mask, high-quality 4:4:4 JPEG.
 * This gives crisp edges on retina screens but cannot add detail the source
 * never had — replace the originals in Studio with true high-resolution files
 * whenever they are available.
 *
 * `sharp` is resolved through Next.js (a dependency of `next`), so no extra
 * dependency is added to the project.
 */
import { createRequire } from "node:module";
import { resolve } from "node:path";

import {
  ORIGINALS_DIR,
  PHOTOGRAPHY_DIR,
  servicePhotography,
} from "./service-photography.manifest.mjs";

const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve("next/package.json"))("sharp");

for (const entry of servicePhotography) {
  const source = resolve(process.cwd(), ORIGINALS_DIR, entry.legacyFile);
  const target = resolve(process.cwd(), PHOTOGRAPHY_DIR, entry.file);
  const meta = await sharp(source).metadata();
  const info = await sharp(source)
    .resize(meta.width * 2, meta.height * 2, { kernel: "lanczos3" })
    .sharpen({ sigma: 0.8, m1: 0.7, m2: 0.35 })
    .jpeg({ quality: 93, chromaSubsampling: "4:4:4", mozjpeg: true })
    .toFile(target);
  console.log(`${entry.file}: ${meta.width}x${meta.height} -> ${info.width}x${info.height} (${Math.round(info.size / 1024)} KB)`);
}
