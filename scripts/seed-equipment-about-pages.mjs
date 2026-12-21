/**
 * Additive, idempotent content for the new Equipment catalogue and About page fields.
 *
 *   node scripts/seed-equipment-about-pages.mjs --dry-run   # print the plan, no writes
 *   node scripts/seed-equipment-about-pages.mjs             # apply to the published documents
 *
 * Uses setIfMissing only: fields that already have a value (including anything edited in
 * Studio) are never overwritten, and re-runs are no-ops. Copy restates claims already
 * published on the site; no assets are uploaded. Each document is backed up to
 * .sanity-backups/ (git-ignored) first. Reads SANITY_API_WRITE_TOKEN from .env.local.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "next-sanity";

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
const feature = (key, title, description, iconKey) => ({ _type: "featureItem", _key: key, title, description, iconKey });

const PLANS = [
  {
    id: "equipmentCataloguePage",
    content: {
      headingAccent: "polished event experiences",
      secondaryCta: cta("Browse the catalogue", "#catalogue", "text"),
      highlightsHeading: "Why enquire through Mirori",
      highlights: [
        feature("enquiry", "Enquiry-led catalogue", "Not an online store. Tell Mirori what your event needs.", "chat"),
        feature("source", "Sourced or supplied", "Catalogue entries Mirori can source or supply for celebrations.", "supplies"),
        feature("pricing", "Confirmed directly", "Availability and pricing are confirmed directly with Mirori.", "mail"),
      ],
      catalogueEyebrow: "The catalogue",
      catalogueHeading: "Browse equipment and supplies",
      catalogueDescription: "Filter by category or search by name, then open any item for details or to enquire.",
      closingHeading: "Not sure what you need?",
      closingDescription:
        "Tell Mirori about your event and the team will confirm what can be sourced or supplied, with availability and pricing.",
      closingCta: cta("Enquire about equipment", "/contact/"),
    },
  },
  {
    id: "aboutPage",
    content: {
      headingAccent: "crafted with care",
      valuesHeading: "What we value",
    },
    /** Icons for existing value items, matched by _key so titles and order are untouched. */
    arrayItems: { field: "values", property: "iconKey", byKey: { "val-356a192b": "sparkle", "val-da4b9237": "heart", "val-77de68da": "chat" } },
  },
];

for (const plan of PLANS) {
  const [doc, draft] = await Promise.all([client.getDocument(plan.id), client.getDocument(`drafts.${plan.id}`)]);
  if (!doc) {
    console.error(`${plan.id} not found; create it in Studio first.`);
    process.exit(1);
  }
  if (draft) {
    console.error(`An unpublished Studio draft of ${plan.id} exists. Publish or discard it first.`);
    process.exit(1);
  }

  const missing = Object.fromEntries(Object.entries(plan.content).filter(([key]) => doc[key] === undefined));
  if (plan.arrayItems) {
    const { field, property, byKey } = plan.arrayItems;
    for (const item of doc[field] ?? []) {
      if (byKey[item._key] && item[property] === undefined) {
        missing[`${field}[_key=="${item._key}"].${property}`] = byKey[item._key];
      }
    }
  }
  const kept = Object.keys(plan.content).filter((key) => doc[key] !== undefined);
  if (kept.length) console.log(`${plan.id}: keeping existing values for ${kept.join(", ")}`);
  if (Object.keys(missing).length === 0) {
    console.log(`${plan.id}: nothing to add.`);
    continue;
  }

  const backupName = `${plan.id}-${doc._rev}.json`;
  if (!DRY_RUN) {
    const backupDir = resolve(process.cwd(), ".sanity-backups");
    mkdirSync(backupDir, { recursive: true });
    writeFileSync(resolve(backupDir, backupName), JSON.stringify(doc, null, 2));
  }
  console.log(`${plan.id}: ${DRY_RUN ? "would back up" : "backed up"} -> .sanity-backups/${backupName}`);
  console.log(`${plan.id}: ${DRY_RUN ? "would add" : "adding"} ${Object.keys(missing).join(", ")}`);

  if (!DRY_RUN) {
    const result = await client.patch(plan.id).ifRevisionId(doc._rev).setIfMissing(missing).commit();
    console.log(`${plan.id}: patched (rev ${result._rev}).`);
  }
}
