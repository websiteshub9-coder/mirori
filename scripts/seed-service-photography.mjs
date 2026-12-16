/**
 * Idempotent Sanity migration: four supplied service photographs.
 *
 *   node scripts/seed-service-photography.mjs --dry-run   # plan only, no writes
 *   node scripts/seed-service-photography.mjs             # apply
 *
 * What it does
 *  1. Uploads each 1728×2304 master (see media-seed/make-hq.mjs) ONCE as a genuine Sanity image asset. Sanity
 *     de-duplicates by content hash, and we also look up by filename first, so
 *     re-running never creates duplicate binaries.
 *  2. Creates one `galleryItem` per image with `createIfNotExists` (stable IDs,
 *     approved, reuses the same asset reference). Existing Studio edits are kept.
 *  3. Sets `homepagePanelImage` on the matching `service` with `setIfMissing`
 *     (same asset reference). Existing `heroMedia`, copy, CTAs and every other
 *     field are untouched, and a later Studio replacement is never overwritten.
 *
 * Secrets: reads SANITY_API_WRITE_TOKEN from .env.local (never printed).
 * Nothing is deleted. Local file paths are never stored in Sanity documents.
 */
import { createReadStream, existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "next-sanity";

import {
  LICENCE_NOTE,
  PHOTOGRAPHY_DIR,
  servicePhotography,
} from "./media-seed/service-photography.manifest.mjs";

const DRY_RUN = process.argv.includes("--dry-run");

function loadEnvLocal() {
  const env = { ...process.env };
  const file = resolve(process.cwd(), ".env.local");
  if (!existsSync(file)) return env;
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq < 0) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    if (!env[key]) env[key] = value;
  }
  return env;
}

const env = loadEnvLocal();
const projectId = env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = env.NEXT_PUBLIC_SANITY_DATASET || "production";
const token = env.SANITY_API_WRITE_TOKEN;

if (!projectId) {
  console.error("Missing NEXT_PUBLIC_SANITY_PROJECT_ID");
  process.exit(1);
}
if (!token && !DRY_RUN) {
  console.error("Missing SANITY_API_WRITE_TOKEN in .env.local.");
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-01-01",
  useCdn: false,
  token: token || env.SANITY_API_READ_TOKEN,
});

const report = {
  assetsUploaded: [],
  assetsReused: [],
  galleryCreated: [],
  galleryExisting: [],
  galleryUpgraded: [],
  servicesUpgraded: [],
  servicesUpdated: [],
  servicesAlreadySet: [],
  warnings: [],
};

function mediaRef(assetId, entry) {
  const { x, y, width, height } = entry.hotspot;
  return {
    _type: "mediaRef",
    source: "sanity",
    sanityImage: {
      _type: "image",
      asset: { _type: "reference", _ref: assetId },
      hotspot: { _type: "sanity.imageHotspot", x, y, width, height },
      crop: { _type: "sanity.imageCrop", top: 0, bottom: 0, left: 0, right: 0 },
      alt: entry.alt,
    },
  };
}

async function ensureAsset(entry) {
  const abs = resolve(process.cwd(), PHOTOGRAPHY_DIR, entry.file);
  if (!existsSync(abs)) throw new Error(`Missing source file: ${PHOTOGRAPHY_DIR}/${entry.file}`);

  const existing = await client.fetch(
    `*[_type == "sanity.imageAsset" && originalFilename == $filename][0]{_id}`,
    { filename: entry.file },
  );
  if (existing?._id) {
    report.assetsReused.push(entry.file);
    return existing._id;
  }
  if (DRY_RUN) {
    report.assetsUploaded.push(`${entry.file} (dry-run)`);
    return `image-dry-run-${entry.key}`;
  }
  const uploaded = await client.assets.upload("image", createReadStream(abs), {
    filename: entry.file,
    contentType: "image/jpeg",
    title: entry.title,
    description: entry.alt,
    creditLine: LICENCE_NOTE,
  });
  report.assetsUploaded.push(entry.file);
  return uploaded._id;
}

/** True when `assetRef` is an earlier upload of this photo made by this script. */
async function isLegacyAsset(assetRef, entry) {
  if (!assetRef) return false;
  const legacy = await client.fetch(
    `*[_id == $id && originalFilename in $filenames][0]{_id}`,
    { id: assetRef, filenames: [entry.legacyFile, ...entry.supersededFiles] },
  );
  return Boolean(legacy?._id);
}

async function ensureGalleryItem(entry, assetId) {
  const found = await client.fetch(
    `*[_id == $id][0]{_id, "asset": media.sanityImage.asset._ref}`,
    { id: entry.galleryId },
  );
  if (found?._id) {
    if (found.asset !== assetId && (await isLegacyAsset(found.asset, entry))) {
      // Upgrade the untouched 768px upload to the HD master; Studio edits are left alone.
      if (!DRY_RUN) {
        await client
          .patch(entry.galleryId)
          .set({ media: mediaRef(assetId, entry) })
          .commit();
      }
      report.galleryUpgraded.push(entry.galleryId);
    } else {
      report.galleryExisting.push(entry.galleryId);
    }
    return;
  }
  const doc = {
    _id: entry.galleryId,
    _type: "galleryItem",
    title: entry.title,
    slug: { _type: "slug", current: entry.slug },
    description: entry.description,
    caption: entry.caption,
    altText: entry.alt,
    media: mediaRef(assetId, entry),
    category: { _type: "reference", _ref: entry.categoryId, _weak: true },
    relatedService: { _type: "reference", _ref: entry.serviceId, _weak: true },
    eventType: entry.eventType,
    featured: false,
    sortOrder: entry.sortOrder,
    approvalStatus: "approved",
    licenceType: "client-supplied",
    attribution: LICENCE_NOTE,
  };
  if (!DRY_RUN) await client.createIfNotExists(doc);
  report.galleryCreated.push(entry.galleryId);
}

async function ensureServicePanelImage(entry, assetId) {
  const service = await client.fetch(
    `*[_id == $id][0]{_id, "asset": homepagePanelImage.sanityImage.asset._ref}`,
    { id: entry.serviceId },
  );
  if (!service?._id) {
    report.warnings.push(`Service ${entry.serviceId} not found — panel image not set.`);
    return;
  }
  if (service.asset) {
    if (service.asset !== assetId && (await isLegacyAsset(service.asset, entry))) {
      if (!DRY_RUN) {
        await client
          .patch(entry.serviceId)
          .set({ homepagePanelImage: mediaRef(assetId, entry) })
          .commit();
      }
      report.servicesUpgraded.push(entry.serviceId);
    } else {
      report.servicesAlreadySet.push(entry.serviceId);
    }
    return;
  }
  if (!DRY_RUN) {
    await client
      .patch(entry.serviceId)
      .setIfMissing({ homepagePanelImage: mediaRef(assetId, entry) })
      .commit();
  }
  report.servicesUpdated.push(entry.serviceId);
}

async function main() {
  console.log(`${DRY_RUN ? "[dry-run] " : ""}dataset=${dataset}`);
  for (const entry of servicePhotography) {
    const assetId = await ensureAsset(entry);
    await ensureGalleryItem(entry, assetId);
    await ensureServicePanelImage(entry, assetId);
  }
  console.log(JSON.stringify(report, null, 2));
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
