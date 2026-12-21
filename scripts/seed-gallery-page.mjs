/**
 * Additive, idempotent content for the Gallery page singleton's new sections.
 *
 *   node scripts/seed-gallery-page.mjs --dry-run   # print the plan, no writes
 *   node scripts/seed-gallery-page.mjs             # apply to the published document
 *
 * Uses setIfMissing only: fields that already have a value (including anything edited in
 * Studio) are never overwritten, and re-runs are no-ops. Featured photos reference existing
 * approved gallery items; no assets are uploaded. The document is backed up to
 * .sanity-backups/ (git-ignored) first. Reads SANITY_API_WRITE_TOKEN from .env.local.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "next-sanity";

const DRY_RUN = process.argv.includes("--dry-run");
const DOC_ID = "galleryPage";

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
  dataset: env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-01-01",
  useCdn: false,
  token: token || env.SANITY_API_READ_TOKEN,
  perspective: "raw",
});

const cta = (label, href, style = "primary") => ({ _type: "cta", label, href, style });

const FEATURED_ITEM_IDS = [
  "gallery-item-wedding-couple-in-the-garden",
  "gallery-item-360-photo-booth-experience",
  "gallery-item-interactive-photo-booth-experience",
];

const content = {
  headingAccent: "worth remembering",
  secondaryCta: cta("Browse the Collection", "#collection", "text"),

  introEyebrow: "The Mirori Collection",
  introHeading: "Every celebration, beautifully remembered.",
  introHeadingAccent: "beautifully remembered",
  introDescription:
    "A curated collection of celebration moments — 360° and AI photo booth experiences, wedding and event photography, and the setups that bring an occasion together.",

  featuredEnabled: true,
  featuredEyebrow: "Featured",
  featuredHeading: "Signature moments",
  featuredDescription: "A few favourite frames from the collection. Select any photo to see it in full.",
  featuredItems: FEATURED_ITEM_IDS.map((id) => ({
    _type: "reference",
    _key: id.replace(/^gallery-item-/, "").replace(/[^a-z0-9]/g, "").slice(0, 12),
    _ref: id,
  })),
  featuredCta: cta("Explore the Full Collection", "#collection", "text"),

  collectionEyebrow: "Portfolio",
  collectionHeading: "Browse the collection",
  collectionDescription: "Filter by occasion or search for a moment, then select any photo to view it in full.",
  searchPlaceholder: "Search weddings, booths, parties…",
  showResultCount: true,
  showCategoryCounts: true,

  closingHeading: "Planning an event of your own?",
  closingDescription:
    "Tell us about your date, venue and guests, and Mirori will help you plan the right photo booth, photography or equipment for the occasion.",
  closingCta: cta("Enquire About Your Event", "/contact/"),
};

const [doc, draft, featured] = await Promise.all([
  client.getDocument(DOC_ID),
  client.getDocument(`drafts.${DOC_ID}`),
  client.fetch(`*[_id in $ids]{_id, approvalStatus}`, { ids: FEATURED_ITEM_IDS }),
]);

if (!doc) {
  console.error(`${DOC_ID} not found; create it in Studio first.`);
  process.exit(1);
}
if (draft) {
  console.error(`An unpublished Studio draft of ${DOC_ID} exists. Publish or discard it first.`);
  process.exit(1);
}
const unapproved = FEATURED_ITEM_IDS.filter(
  (id) => featured.find((item) => item._id === id)?.approvalStatus !== "approved",
);
if (unapproved.length) {
  console.error(`Featured items missing or not approved: ${unapproved.join(", ")}`);
  process.exit(1);
}

const missing = Object.fromEntries(Object.entries(content).filter(([key]) => doc[key] === undefined));
const kept = Object.keys(content).filter((key) => !(key in missing));

if (kept.length) console.log(`${DOC_ID}: keeping existing values for ${kept.join(", ")}`);
if (Object.keys(missing).length === 0) {
  console.log(`${DOC_ID}: nothing to add.`);
  process.exit(0);
}

const backupDir = resolve(process.cwd(), ".sanity-backups");
const backupName = `${DOC_ID}-${doc._rev}.json`;
if (!DRY_RUN) {
  mkdirSync(backupDir, { recursive: true });
  writeFileSync(resolve(backupDir, backupName), JSON.stringify(doc, null, 2));
}
console.log(`${DOC_ID}: ${DRY_RUN ? "would back up" : "backed up"} -> .sanity-backups/${backupName}`);
console.log(`${DOC_ID}: ${DRY_RUN ? "would add" : "adding"} ${Object.keys(missing).join(", ")}`);

if (!DRY_RUN) {
  const result = await client.patch(DOC_ID).ifRevisionId(doc._rev).setIfMissing(missing).commit();
  console.log(`${DOC_ID}: patched (rev ${result._rev}).`);
}
