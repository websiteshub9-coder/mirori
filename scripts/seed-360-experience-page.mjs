/**
 * One-time, idempotent Sanity content migration for the 360° Photo Booth Hire experience page.
 *
 *   node scripts/seed-360-experience-page.mjs --dry-run   # print the plan, no writes
 *   node scripts/seed-360-experience-page.mjs --draft     # write as a Studio draft for review
 *   node scripts/seed-360-experience-page.mjs             # apply to the published document
 *
 * Only patches `service-360-photo-booth-hire`. Brief-approved copy replaces the older section copy
 * once (while `pageLayout` is not yet "experience"); after that, re-runs only fill missing fields so
 * later Studio edits are never overwritten. The client-written `description`, `title`,
 * `shortDescription` (homepage panel) and SEO title are kept. No assets are uploaded: the hero reuses
 * the existing HD 360° photograph and the gallery references existing approved gallery items.
 *
 * Before writing, the replaced fields are saved to .sanity-backups/ (git-ignored); Sanity document
 * history also keeps every revision. Reads SANITY_API_WRITE_TOKEN from .env.local (never printed).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "next-sanity";

const DRY_RUN = process.argv.includes("--dry-run");
/** Write the result as a Studio draft (published page untouched) for review before publishing. */
const AS_DRAFT = process.argv.includes("--draft");
const SERVICE_ID = "service-360-photo-booth-hire";
const SLUG = "360-photo-booth-hire";
const ENQUIRY_HREF = `/contact/?service=${SLUG}`;
const GALLERY_ITEM_IDS = ["gallery-item-360-photo-booth-experience", "gallery-item-360-glamour"];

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
  perspective: "raw",
});

const key = (value) => value.replace(/[^a-z0-9]/gi, "").slice(0, 12).toLowerCase();

const feature = (title, description, iconKey) => ({
  _type: "featureItem",
  _key: key(title),
  title,
  description,
  iconKey,
});

const step = (stepNumber, title, description, iconKey) => ({
  _type: "stepItem",
  _key: `step${stepNumber}`,
  stepNumber,
  title,
  description,
  iconKey,
});

const cta = (label, href, style = "primary") => ({ _type: "cta", label, href, style });

/** Applied once, replacing the older section copy with the approved brief copy. */
function experienceCopy(doc) {
  const patch = {
    pageLayout: "experience",
    eyebrow: "THE MIRORI EXPERIENCE",
    cta: cta("Enquire Now", ENQUIRY_HREF),
    secondaryCta: cta("Explore the Experience", "#experience", "text"),
    benefits: [
      feature("A moment in motion", "Cinematic, slow-motion videos.", "motion"),
      feature("Instant shareable videos", "Send straight to your guests.", "share"),
      feature("Professional attendant", "Full setup and on-the-day support.", "team"),
      feature("UK-wide hire", "London, Manchester and beyond.", "location"),
    ],
    features: [
      feature(
        "Cinematic 360° capture",
        "Studio-quality, slow-motion videos that showcase your event.",
        "camera",
      ),
      feature(
        "Fully hosted experience",
        "We handle setup, operation and guest guidance from start to finish.",
        "hosted",
      ),
      feature("Instant sharing", "Guests can easily view, download and share their videos.", "share"),
    ],
    howItWorks: [
      step(1, "Step on", "Guests step onto the 360° platform with their group.", "platform"),
      step(2, "Strike a pose", "The camera spins around to capture stunning slow-motion footage.", "spin"),
      step(3, "Share the moment", "Receive your video instantly and share it with friends and family.", "share"),
    ],
    enquiryHeading: "Ready to create a moment worth replaying?",
    enquiryDescription:
      "Tell us about your event and we'll tailor the perfect 360° experience for you.",
    gallery: GALLERY_ITEM_IDS.map((id) => ({
      _type: "reference",
      _key: key(id.replace("gallery-item-", "")),
      _ref: id,
    })),
  };

  // Hero: the HD 360° photograph already used on the homepage panel (same asset, hotspot and alt).
  if (doc.homepagePanelImage?.sanityImage?.asset?._ref) {
    patch.heroMedia = doc.homepagePanelImage;
  }
  // Introduction: the previous hero photograph (spinning guest), keeping its alt text.
  if (doc.heroMedia?.sanityImage?.asset?._ref && !doc.introMedia) {
    patch.introMedia = doc.heroMedia;
  }
  return patch;
}

/** Filled only where empty — safe on every run. */
const missingDefaults = {
  heroHeading: "360° Photo Booth Hire",
  heroDescription:
    "Immersive 360° videos that capture the energy, style and unforgettable moments of your event.",
  benefitsHeading: "Why guests love the 360° booth",
  introHeading: "Make every moment unforgettable.",
  introHeadingAccent: "unforgettable",
  introSubheading: "A show-stopping experience for any event.",
  howItWorksHeading: "How it works",
  galleryHeading: "See the 360° experience in action.",
  galleryCta: cta("View Gallery", "/gallery/", "secondary"),
  enquiryCta: cta("Get a quote", ENQUIRY_HREF),
};

async function main() {
  console.log(`${DRY_RUN ? "[dry-run] " : ""}dataset=${dataset} document=${SERVICE_ID}`);

  const [doc, draft, galleryItems] = await Promise.all([
    client.getDocument(SERVICE_ID),
    client.getDocument(`drafts.${SERVICE_ID}`),
    client.fetch(`*[_id in $ids]{_id, approvalStatus}`, { ids: GALLERY_ITEM_IDS }),
  ]);

  if (!doc) throw new Error(`${SERVICE_ID} not found.`);
  if (draft) {
    throw new Error(
      `An unpublished Studio draft exists for ${SERVICE_ID}. Publish or discard it first so this migration does not conflict with it.`,
    );
  }
  const unapproved = GALLERY_ITEM_IDS.filter(
    (id) => !galleryItems.some((item) => item._id === id && item.approvalStatus === "approved"),
  );
  if (unapproved.length) throw new Error(`Gallery items missing or not approved: ${unapproved.join(", ")}`);

  const firstRun = doc.pageLayout !== "experience";
  const set = firstRun ? experienceCopy(doc) : {};
  const setIfMissing = Object.fromEntries(
    Object.entries(missingDefaults).filter(([field]) => doc[field] == null),
  );

  if (firstRun) {
    const backupDir = resolve(process.cwd(), ".sanity-backups");
    const backupFile = resolve(backupDir, `${SERVICE_ID}-${doc._rev}.json`);
    const previous = Object.fromEntries(Object.keys(set).map((field) => [field, doc[field] ?? null]));
    if (!DRY_RUN) {
      mkdirSync(backupDir, { recursive: true });
      writeFileSync(backupFile, `${JSON.stringify({ _id: doc._id, _rev: doc._rev, previous }, null, 2)}\n`);
    }
    console.log(`${DRY_RUN ? "would back up" : "backed up"} replaced fields -> .sanity-backups/${SERVICE_ID}-${doc._rev}.json`);
  }

  console.log(
    JSON.stringify(
      { firstRun, setFields: Object.keys(set), setIfMissingFields: Object.keys(setIfMissing) },
      null,
      2,
    ),
  );

  if (!Object.keys(set).length && !Object.keys(setIfMissing).length) {
    console.log("Nothing to do.");
    return;
  }
  if (DRY_RUN) return;

  if (AS_DRAFT) {
    const draftDoc = { ...doc, ...setIfMissing, ...set, _id: `drafts.${SERVICE_ID}` };
    for (const systemField of ["_rev", "_updatedAt", "_createdAt"]) delete draftDoc[systemField];
    for (const field of Object.keys(setIfMissing)) {
      if (doc[field] != null) draftDoc[field] = doc[field];
    }
    const created = await client.create(draftDoc);
    console.log(`Created review draft ${created._id}. Publish it in Studio, or delete it and run without --draft.`);
    return;
  }

  const result = await client
    .patch(SERVICE_ID)
    .ifRevisionId(doc._rev)
    .set(set)
    .setIfMissing(setIfMissing)
    .commit({ autoGenerateArrayKeys: false });
  console.log(`Patched ${result._id} (rev ${result._rev}).`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
