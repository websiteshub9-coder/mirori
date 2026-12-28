/**
 * Renames the photography and equipment services in Sanity, puts the homepage panels in the
 * agreed order and adds DEMO equipment prices.
 *
 *   node scripts/update-service-names-and-prices.mjs            # show the plan, change nothing
 *   node scripts/update-service-names-and-prices.mjs --apply    # publish the changes
 *
 * A field is changed only while it still holds the old value listed here, so anything edited in
 * Studio is kept and running this again changes nothing. A document with an unpublished Studio
 * draft is skipped. Page addresses never change. Old values are saved to .sanity-backups/
 * (git-ignored) first. Reads SANITY_API_WRITE_TOKEN from .env.local (never printed).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "next-sanity";

const APPLY = process.argv.includes("--apply");

const PHOTOGRAPHY = "Wedding & Events Photography & Video";
const EQUIPMENT = "Events • Exhibitions • Occasions Hire Equipment";

const RENAMES = {
  "Wedding Photography": PHOTOGRAPHY,
  "Wedding & Event Photography": PHOTOGRAPHY,
  "Wedding & Event Photo + Video": PHOTOGRAPHY,
  "Wedding & Event Photo and Video Services": PHOTOGRAPHY,
  "Wedding & Event Photography UK": `${PHOTOGRAPHY} UK`,
  // First wording of the new names, published on 28 December 2026.
  "Wedding and Events Photography and Video": PHOTOGRAPHY,
  "Wedding and Events Photography and Video UK": `${PHOTOGRAPHY} UK`,
  "Events - Exhibitions - Occasions Hire Equipment": EQUIPMENT,
  "Events - Exhibitions - Occasions Hire Equipment UK": `${EQUIPMENT} UK`,
  "Event Equipment": EQUIPMENT,
  "Event Equipment & Supplies": EQUIPMENT,
  "Event Equipment, Accessories & Consumables": EQUIPMENT,
  "Event Equipment & Supplies UK": `${EQUIPMENT} UK`,
};

/** Demo amounts only. Replace them in Studio: Equipment → item → Pricing. */
const DEMO_PRICES = {
  "equipment-item-event-lighting-kit": { price: 85, unit: "per day" },
  "equipment-item-backdrop-support-kit": { price: 45, unit: "per day" },
  "equipment-item-guest-accessory-pack": { price: 35, unit: "per event" },
  "equipment-item-print-consumables-set": { price: 60, unit: "per set" },
};
const PRICE_NOTE = "Guide price. Mirori confirms the final price with your quote.";
const OLD_PRICE_SENTENCE = /\s*(?:Price on request|Pricing confirmed directly with Mirori)\.\s*$/;

const SERVICE_IDS = ["service-wedding-event-photography", "service-event-equipment-supplies"];

/** Homepage panels, left to right. Applied only while the panels are still in the old order. */
const OLD_PANEL_ORDER = ["service-360-photo-booth-hire", "service-ai-photo-booth-hire", ...SERVICE_IDS];
const NEW_PANEL_ORDER = [...OLD_PANEL_ORDER].reverse();

const DOCUMENT_IDS = [...SERVICE_IDS, "navigation", "homepage", ...Object.keys(DEMO_PRICES)];

/** Returns { set, changes } for one published document. */
export function planDocument(doc) {
  const set = {};
  const changes = [];
  const change = (path, from, to) => {
    set[path] = to;
    changes.push({ path, from: from ?? null, to });
  };
  const rename = (path, value) => {
    if (typeof value === "string" && Object.hasOwn(RENAMES, value)) change(path, value, RENAMES[value]);
  };

  if (SERVICE_IDS.includes(doc._id)) {
    for (const field of ["title", "homepageTitle", "breadcrumbLabel"]) rename(field, doc[field]);
    rename("seo.metaTitle", doc.seo?.metaTitle);
  }

  if (doc._id === "navigation") {
    for (const item of doc.primaryItems ?? []) {
      const parent = `primaryItems[_key=="${item._key}"]`;
      rename(`${parent}.label`, item.label);
      for (const child of item.children ?? []) {
        rename(`${parent}.children[_key=="${child._key}"].label`, child.label);
      }
    }
  }

  if (doc._id === "homepage") {
    for (const section of doc.sections ?? []) {
      const panels = section._type === "servicesOverviewSection" ? (section.services ?? []) : [];
      if (panels.map((panel) => panel._ref).join() === OLD_PANEL_ORDER.join()) {
        change(
          `sections[_key=="${section._key}"].services`,
          panels,
          NEW_PANEL_ORDER.map((id) => panels.find((panel) => panel._ref === id)),
        );
      }
      for (const node of section.nodes ?? []) {
        rename(`sections[_key=="${section._key}"].nodes[_key=="${node._key}"].label`, node.label);
      }
    }
  }

  const demo = DEMO_PRICES[doc._id];
  const pricing = doc.pricing;
  const unpriced = typeof pricing?.price !== "number" && (!pricing || pricing.priceOnRequest === true);
  if (demo && unpriced) {
    const label = pricing?.priceLabel;
    if (!label || label === "Price on request") {
      change("pricing", pricing, {
        _type: "pricingInfo",
        priceOnRequest: false,
        price: demo.price,
        currency: pricing?.currency || "GBP",
        pricingExplanation: pricing?.pricingExplanation || PRICE_NOTE,
      });
      if (!doc.unit) change("unit", doc.unit, demo.unit);
      const text = doc.shortDescription;
      if (typeof text === "string" && OLD_PRICE_SENTENCE.test(text)) {
        change("shortDescription", text, text.replace(OLD_PRICE_SENTENCE, ""));
      }
    }
  }

  return { set, changes };
}

function loadEnvLocal() {
  const env = { ...process.env };
  const file = resolve(process.cwd(), ".env.local");
  if (!existsSync(file)) return env;
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    const eq = trimmed.indexOf("=");
    if (!trimmed || trimmed.startsWith("#") || eq < 0) continue;
    const key = trimmed.slice(0, eq).trim();
    if (!env[key]) env[key] = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
  }
  return env;
}

export async function main(apply = APPLY) {
  const env = loadEnvLocal();
  const projectId = env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const dataset = env.NEXT_PUBLIC_SANITY_DATASET || "production";
  const token = env.SANITY_API_WRITE_TOKEN;
  if (!projectId) throw new Error("Missing NEXT_PUBLIC_SANITY_PROJECT_ID in .env.local.");
  if (!token) throw new Error("Missing SANITY_API_WRITE_TOKEN in .env.local.");

  const client = createClient({
    projectId,
    dataset,
    token,
    apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-01-01",
    useCdn: false,
    perspective: "raw",
  });

  console.log(`Dataset: ${dataset}. ${apply ? "Publishing changes." : "Plan only, nothing is changed."}`);
  const ids = [...DOCUMENT_IDS, ...DOCUMENT_IDS.map((id) => `drafts.${id}`)];
  const docs = await client.fetch("*[_id in $ids]", { ids });
  const byId = new Map(docs.map((doc) => [doc._id, doc]));

  const planned = [];
  let skipped = 0;
  for (const id of DOCUMENT_IDS) {
    const doc = byId.get(id);
    if (!doc) {
      console.log(`\n${id}: not found, skipped.`);
      skipped += 1;
      continue;
    }
    const plan = planDocument(doc);
    if (plan.changes.length === 0) {
      console.log(`\n${id}: nothing to change.`);
      continue;
    }
    if (byId.has(`drafts.${id}`)) {
      console.log(`\n${id}: SKIPPED, it has an unpublished draft. Publish or discard it in Studio, then run this again.`);
      skipped += 1;
      continue;
    }
    console.log(`\n${id}:`);
    for (const { path, from, to } of plan.changes) {
      console.log(`  ${path}\n    - ${JSON.stringify(from)}\n    + ${JSON.stringify(to)}`);
    }
    planned.push({ doc, ...plan });
  }

  if (planned.length > 0 && apply) {
    const backupDir = resolve(process.cwd(), ".sanity-backups");
    mkdirSync(backupDir, { recursive: true });
    const file = resolve(backupDir, `service-names-and-prices-${Date.now()}.json`);
    writeFileSync(file, `${JSON.stringify(planned.map(({ doc, changes }) => ({ _id: doc._id, _rev: doc._rev, changes })), null, 2)}\n`);

    // One transaction: either every document is updated or none is.
    const transaction = client.transaction();
    for (const { doc, set } of planned) {
      transaction.patch(doc._id, (patch) => patch.ifRevisionId(doc._rev).set(set));
    }
    await transaction.commit();
    console.log(`\nPublished ${planned.length} documents. Old values saved in .sanity-backups/.`);
  } else if (planned.length > 0) {
    console.log(`\n${planned.length} documents would change. Add --apply to publish.`);
  } else {
    console.log("\nNothing to change.");
  }
  if (skipped > 0) console.log(`${skipped} skipped, see above.`);
  return planned.length;
}

if (process.argv[1] && /update-service-names-and-prices\.mjs$/.test(process.argv[1])) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : "The update failed.");
    process.exitCode = 1;
  });
}
