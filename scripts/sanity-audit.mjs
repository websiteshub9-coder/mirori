import { readFileSync } from "fs";
import { createClient } from "next-sanity";

const env = Object.fromEntries(
  readFileSync(".env.local", "utf8")
    .split(/\r?\n/)
    .filter((l) => l && !l.startsWith("#") && l.includes("="))
    .map((l) => {
      const i = l.indexOf("=");
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
    }),
);

const projectId = env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = env.NEXT_PUBLIC_SANITY_DATASET || "production";
const token = env.SANITY_API_READ_TOKEN;

if (!projectId) {
  console.log(JSON.stringify({ ok: false, error: "missing_project_id" }));
  process.exit(0);
}
if (!token) {
  console.log(JSON.stringify({ ok: false, error: "missing_read_token" }));
  process.exit(0);
}

const client = createClient({
  projectId,
  dataset,
  apiVersion: "2025-01-01",
  useCdn: false,
  token,
  perspective: "raw",
});

const query = `*[_type in $types]{_id,_type} | order(_type asc)`;
const typeList = [
  "siteSettings",
  "navigation",
  "footer",
  "homepage",
  "aboutPage",
  "contactPage",
  "equipmentCataloguePage",
  "galleryPage",
  "reviewsPage",
  "faqPage",
  "blogIndexPage",
  "service",
  "equipmentItem",
  "equipmentCategory",
  "galleryItem",
  "galleryCategory",
  "testimonial",
  "faq",
  "blogPost",
  "blogCategory",
  "locationPage",
  "legalPage",
];

const types = await client.fetch(query, { types: typeList });
const counts = {};
for (const d of types) counts[d._type] = (counts[d._type] || 0) + 1;

const singletonIds = [
  "siteSettings",
  "navigation",
  "footer",
  "homepage",
  "aboutPage",
  "contactPage",
  "equipmentCataloguePage",
  "galleryPage",
  "reviewsPage",
  "faqPage",
  "blogIndexPage",
];
const existingSingletons = types
  .filter((d) => singletonIds.includes(d._id))
  .map((d) => d._id);
const missingSingletons = singletonIds.filter(
  (id) => !existingSingletons.includes(id),
);

const homepage = await client.fetch(
  `*[_type == "homepage" && _id == "homepage"][0]{title, "sectionCount": count(sections), "sectionTypes": sections[]._type}`,
);
const services = await client.fetch(
  `*[_type == "service"]{"slug": slug.current, title} | order(title asc)`,
);

console.log(
  JSON.stringify(
    {
      ok: true,
      projectId,
      dataset,
      totalMatched: types.length,
      counts,
      existingSingletons,
      missingSingletons,
      homepage,
      services,
    },
    null,
    2,
  ),
);
