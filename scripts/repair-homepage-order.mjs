/**
 * Reorder homepage sections to the live Mirori layout and clear empty media.
 *
 * Usage:
 *   pnpm sanity:repair-homepage -- --dry-run
 *   pnpm sanity:repair-homepage
 *
 * Live order: services → brandIntro → orbit → gallery → why → testimonials → enquiry
 * Optional hero collage is moved after those blocks and set visible:false.
 */
import { existsSync, readFileSync } from "fs";
import { resolve } from "path";
import { createClient } from "next-sanity";

const DRY_RUN = process.argv.includes("--dry-run");

const CANONICAL_ORDER = [
  "servicesOverviewSection",
  "brandIntroSection",
  "experienceOrbitSection",
  "featuredGallerySection",
  "whyChooseSection",
  "testimonialsSection",
  "enquirySection",
];

function loadEnvLocal() {
  const envPath = resolve(process.cwd(), ".env.local");
  if (!existsSync(envPath)) return {};
  return Object.fromEntries(
    readFileSync(envPath, "utf8")
      .split(/\r?\n/)
      .filter((line) => line && !line.startsWith("#") && line.includes("="))
      .map((line) => {
        const i = line.indexOf("=");
        return [line.slice(0, i).trim(), line.slice(i + 1).trim()];
      }),
  );
}

function isEmptyMedia(media) {
  if (!media || typeof media !== "object") return true;
  const hasSanity = Boolean(media.sanityImage?.asset?._ref);
  const hasR2 = Boolean(media.r2?.publicUrl) && Boolean(media.r2?.objectKey);
  return !hasSanity && !hasR2;
}

function canonicalizeSections(sections) {
  if (!Array.isArray(sections) || sections.length === 0) {
    return {
      sections,
      changed: false,
      clearedMedia: 0,
      orderChanged: false,
      heroHidden: false,
      types: [],
    };
  }

  const pinned = [];
  const used = new Set();
  for (const type of CANONICAL_ORDER) {
    const match = sections.find((s) => s._type === type);
    if (match) {
      pinned.push(match);
      used.add(match._key);
    }
  }

  const remainder = sections.filter((s) => !used.has(s._key));
  let heroHidden = false;
  const remainderAdjusted = remainder.map((section) => {
    if (section._type === "heroSection" && section.visible !== false) {
      heroHidden = true;
      return { ...section, visible: false };
    }
    return section;
  });

  const next = [...pinned, ...remainderAdjusted];

  let clearedMedia = 0;
  const cleaned = next.map((section) => {
    if (
      (section._type === "heroSection" || section._type === "whyChooseSection") &&
      Object.prototype.hasOwnProperty.call(section, "media") &&
      isEmptyMedia(section.media)
    ) {
      clearedMedia += 1;
      const clone = { ...section };
      delete clone.media;
      return clone;
    }
    return section;
  });

  const beforeKeys = sections.map((s) => `${s._key}:${s.visible !== false}`).join(",");
  const afterKeys = cleaned.map((s) => `${s._key}:${s.visible !== false}`).join(",");
  const orderChanged = beforeKeys !== afterKeys;

  return {
    sections: cleaned,
    changed: orderChanged || clearedMedia > 0 || heroHidden,
    clearedMedia,
    orderChanged,
    heroHidden,
    types: cleaned.map((s) => `${s._type}${s.visible === false ? "(hidden)" : ""}`),
  };
}

const env = loadEnvLocal();
const token = env.SANITY_API_WRITE_TOKEN;
if (!token) {
  console.error("SANITY_API_WRITE_TOKEN is required");
  process.exit(1);
}

const client = createClient({
  projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-01-01",
  useCdn: false,
  token,
  perspective: "raw",
});

const ids = ["homepage", "drafts.homepage"];
const report = [];

for (const id of ids) {
  const doc = await client.getDocument(id);
  if (!doc) {
    report.push({ id, status: "missing" });
    continue;
  }

  const result = canonicalizeSections(doc.sections);
  if (!result.changed) {
    report.push({ id, status: "unchanged", types: result.types });
    continue;
  }

  if (DRY_RUN) {
    report.push({
      id,
      status: "would-update",
      orderChanged: result.orderChanged,
      clearedMedia: result.clearedMedia,
      heroHidden: result.heroHidden,
      types: result.types,
    });
    continue;
  }

  await client.patch(id).set({ sections: result.sections }).commit({
    autoGenerateArrayKeys: false,
  });

  report.push({
    id,
    status: "updated",
    orderChanged: result.orderChanged,
    clearedMedia: result.clearedMedia,
    heroHidden: result.heroHidden,
    types: result.types,
  });
}

console.log(JSON.stringify({ dryRun: DRY_RUN, report }, null, 2));
