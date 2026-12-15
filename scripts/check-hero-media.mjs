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

const client = createClient({
  projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-01-01",
  useCdn: false,
  token: env.SANITY_API_READ_TOKEN,
  perspective: "published",
});

const data = await client.fetch(`*[_id=="homepage"][0]{
  title,
  "types": sections[]._type,
  "whyItems": count((sections[_type=="whyChooseSection"])[0].items),
  "hero": (sections[_type=="heroSection"])[0]{
    heading,
    "polaroidCount": count(polaroids),
    polaroids[]{
      slot,
      "url": media.sanityImage.asset->url,
      "alt": media.sanityImage.alt
    }
  }
}`);

console.log(JSON.stringify(data, null, 2));
