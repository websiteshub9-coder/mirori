import { readFileSync, existsSync } from "fs";
import { resolve } from "path";
import { createClient } from "next-sanity";

const envPath = resolve(process.cwd(), ".env.local");
const env = Object.fromEntries(
  (existsSync(envPath) ? readFileSync(envPath, "utf8") : "")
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
  perspective: "raw",
});

const docs = await client.fetch(
  `*[_type in $types]{_id,_type,title,"sectionCount":count(sections),"slug":slug.current} | order(_type asc, _id asc)`,
  {
    types: [
      "homepage",
      "siteSettings",
      "navigation",
      "footer",
      "aboutPage",
      "contactPage",
      "equipmentCataloguePage",
      "galleryPage",
      "reviewsPage",
      "faqPage",
      "blogIndexPage",
      "service",
      "equipmentCategory",
      "equipmentItem",
      "galleryCategory",
      "galleryItem",
      "testimonial",
      "faq",
      "blogCategory",
      "blogPost",
      "locationPage",
      "legalPage",
    ],
  },
);

const counts = {};
for (const d of docs) counts[d._type] = (counts[d._type] || 0) + 1;

console.log(
  JSON.stringify(
    {
      projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID,
      dataset: env.NEXT_PUBLIC_SANITY_DATASET,
      total: docs.length,
      counts,
      docs,
    },
    null,
    2,
  ),
);
