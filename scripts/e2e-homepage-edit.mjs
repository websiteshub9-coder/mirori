/**
 * CMS edit round-trip for brand-intro heading (server-side).
 * Applies a temporary heading, verifies published read, restores original.
 */
import { readFileSync, existsSync } from "fs";
import { resolve } from "path";
import { createClient } from "next-sanity";

const env = Object.fromEntries(
  (existsSync(resolve(".env.local")) ? readFileSync(".env.local", "utf8") : "")
    .split(/\r?\n/)
    .filter((l) => l && !l.startsWith("#") && l.includes("="))
    .map((l) => {
      const i = l.indexOf("=");
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
    }),
);

const write = createClient({
  projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-01-01",
  useCdn: false,
  token: env.SANITY_API_WRITE_TOKEN,
});

const read = createClient({
  projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-01-01",
  useCdn: false,
  token: env.SANITY_API_READ_TOKEN,
  perspective: "published",
});

async function brandIntroHeading() {
  return read.fetch(
    `*[_id=="homepage"][0]{"heading": sections[_type=="brandIntroSection"][0].heading}`,
  );
}

async function setBrandIntroHeading(value) {
  const doc = await write.getDocument("homepage");
  const idx = (doc.sections || []).findIndex((s) => s._type === "brandIntroSection");
  if (idx < 0) throw new Error("brandIntroSection missing");
  await write.patch("homepage").set({ [`sections[${idx}].heading`]: value }).commit();
}

const before = await brandIntroHeading();
const original = before?.heading || "Premium Event Experiences";
const testHeading = `CMS E2E ${Date.now()}`;

await setBrandIntroHeading(testHeading);
const after = await brandIntroHeading();
const ok = after?.heading === testHeading;

await setBrandIntroHeading(original);
const restored = await brandIntroHeading();

console.log(
  JSON.stringify(
    {
      ok,
      restored: restored?.heading === original,
      original,
      testApplied: after?.heading === testHeading,
    },
    null,
    2,
  ),
);

if (!ok || restored?.heading !== original) process.exit(1);
