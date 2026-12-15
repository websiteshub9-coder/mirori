/**
 * Verifies published Sanity content without printing secrets.
 * Usage: node scripts/verify-sanity-content.mjs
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

const client = createClient({
  projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-01-01",
  useCdn: false,
  token: env.SANITY_API_READ_TOKEN,
  perspective: "published",
});

const homepage = await client.fetch(
  `*[_type=="homepage" && _id=="homepage"][0]{
    title,
    "sectionTypes": sections[]._type,
    "sectionHeadings": sections[].heading,
    "heroPolaroids": count(sections[_type=="heroSection"][0].polaroids),
    "serviceRefs": count(sections[_type=="servicesOverviewSection"][0].services)
  }`,
);
const services = await client.fetch(
  `*[_type=="service"]|order(sortOrder asc){title,"slug":slug.current,"hasHero":defined(heroMedia)}`,
);
const gallery = await client.fetch(
  `count(*[_type=="galleryItem" && approvalStatus=="approved"])`,
);
const publishedTestimonials = await client.fetch(
  `count(*[_type=="testimonial" && approvalStatus=="approved" && !(_id in path("drafts.**"))])`,
);
const nav = await client.fetch(
  `*[_type=="navigation" && _id=="navigation"][0]{title,"itemCount":count(primaryItems)}`,
);

console.log(
  JSON.stringify(
    {
      homepage,
      services,
      approvedGalleryItems: gallery,
      approvedPublishedTestimonials: publishedTestimonials,
      navigation: nav,
      ok:
        homepage?.title === "Mirori Homepage" &&
        (homepage?.sectionTypes?.length ?? 0) >= 7 &&
        (services?.length ?? 0) === 4 &&
        gallery >= 4 &&
        publishedTestimonials === 0,
    },
    null,
    2,
  ),
);
