/**
 * Verifies published Sanity → revalidate → homepage HTML sync.
 * Temporarily changes the brand-intro heading, then restores it.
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
  token: env.SANITY_API_WRITE_TOKEN,
  useCdn: false,
});

const BRAND_KEY = "sec-3cee6746";
const ORIGINAL = "Premium Event Experiences";
const MARKER = `Premium Event Experiences SYNC ${Date.now().toString().slice(-4)}`;
const site = env.NEXT_PUBLIC_SITE_URL || "http://127.0.0.1:3000";
const secret = env.SANITY_REVALIDATE_SECRET;

async function getPublishedHeading() {
  return write.fetch(
    `*[_id=="homepage"][0]{ "heading": sections[_key==$key][0].heading }`,
    { key: BRAND_KEY },
  );
}

async function setHeading(heading) {
  await write
    .patch("homepage")
    .set({ [`sections[_key=="${BRAND_KEY}"].heading`]: heading })
    .commit({ autoGenerateArrayKeys: false });
}

async function revalidate() {
  const res = await fetch(`${site}/api/revalidate`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${secret}`,
    },
    body: JSON.stringify({ _type: "homepage" }),
  });
  return { status: res.status, body: await res.json() };
}

async function pageHas(text) {
  const html = await (await fetch(`${site}/?t=${Date.now()}`)).text();
  return html.includes(text);
}

const before = await getPublishedHeading();
console.log("before", before);

await setHeading(MARKER);
const published = await getPublishedHeading();
const rev = await revalidate();
// Allow a beat for cache components / turbopack
await new Promise((r) => setTimeout(r, 400));
const seen = await pageHas(MARKER);

await setHeading(ORIGINAL);
await revalidate();
const restored = await pageHas(ORIGINAL);

console.log(
  JSON.stringify(
    {
      publishedApiHeading: published?.heading,
      revalidate: rev,
      homepageShowedMarker: seen,
      homepageRestored: restored,
      ok: published?.heading === MARKER && seen && restored,
    },
    null,
    2,
  ),
);

if (!(published?.heading === MARKER && seen && restored)) process.exit(1);
