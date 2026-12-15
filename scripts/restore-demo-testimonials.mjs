/**
 * Restore homepage testimonials carousel with editable demo content.
 *
 * - Uploads AI-generated professional portrait fixtures
 * - Creates / updates 5 approved featured testimonial documents
 * - Wires them into the homepage testimonials section (visible)
 * - Leaves documents fully editable / removable in Sanity Studio
 *
 * Usage: node scripts/restore-demo-testimonials.mjs
 */
import { createReadStream, existsSync, readFileSync } from "fs";
import { resolve } from "path";
import { createClient } from "next-sanity";

function loadEnvLocal() {
  const envPath = resolve(process.cwd(), ".env.local");
  if (!existsSync(envPath)) return {};
  return Object.fromEntries(
    readFileSync(envPath, "utf8")
      .split(/\r?\n/)
      .filter((line) => line && !line.startsWith("#") && line.includes("="))
      .map((line) => {
        const i = line.indexOf("=");
        return [line.slice(0, i).trim(), line.slice(i + 1).trim()];
      }),
  );
}

const env = { ...process.env, ...loadEnvLocal() };
const projectId = env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = env.NEXT_PUBLIC_SANITY_DATASET || "production";
const token = env.SANITY_API_WRITE_TOKEN;

if (!projectId || !token) {
  console.error("Missing NEXT_PUBLIC_SANITY_PROJECT_ID or SANITY_API_WRITE_TOKEN");
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-01-01",
  useCdn: false,
  token,
});

const PORTRAITS = [
  {
    id: "testimonial-demo-sophie",
    file: "public/images/fixtures/testimonials/sophie.jpg",
    filename: "mirori-testimonial-portrait-sophie.jpg",
    alt: "Demo portrait — Sophie Williams (placeholder, not a real Mirori client)",
    authorName: "Sophie Williams",
    designation: "Wedding Client",
    company: null,
    quote:
      "Mirori made our wedding celebration even more special. The photo booth experience was fantastic, and our guests absolutely loved it.",
    eventType: "wedding",
    sortOrder: 1,
  },
  {
    id: "testimonial-demo-daniel",
    file: "public/images/fixtures/testimonials/daniel.jpg",
    filename: "mirori-testimonial-portrait-daniel.jpg",
    alt: "Demo portrait — Daniel Carter (placeholder, not a real Mirori client)",
    authorName: "Daniel Carter",
    designation: "Corporate Event Organiser",
    company: "Northbridge Events",
    quote:
      "The team was professional, organised and attentive to every detail. Everything came together beautifully on the day.",
    eventType: "corporate",
    sortOrder: 2,
    externalUrl: "https://example.com/demo-case-study",
    ctaLabel: "Read Case Study",
  },
  {
    id: "testimonial-demo-olivia",
    file: "public/images/fixtures/testimonials/olivia.jpg",
    filename: "mirori-testimonial-portrait-olivia.jpg",
    alt: "Demo portrait — Olivia Bennett (placeholder, not a real Mirori client)",
    authorName: "Olivia Bennett",
    designation: "Private Event Client",
    company: null,
    quote:
      "From the setup to the final experience, everything felt seamless. Our guests had an amazing time.",
    eventType: "party",
    sortOrder: 3,
  },
  {
    id: "testimonial-demo-james",
    file: "public/images/fixtures/testimonials/james.jpg",
    filename: "mirori-testimonial-portrait-james.jpg",
    alt: "Demo portrait — James Morgan (placeholder, not a real Mirori client)",
    authorName: "James Morgan",
    designation: "Event Coordinator",
    company: "Lumen Gatherings",
    quote:
      "A brilliant team delivering memorable event experiences. The equipment and presentation were excellent.",
    eventType: "corporate",
    sortOrder: 4,
    externalUrl: "https://example.com/demo-review",
    ctaLabel: "View Testimonial",
  },
  {
    id: "testimonial-demo-amelia",
    file: "public/images/fixtures/testimonials/amelia.jpg",
    filename: "mirori-testimonial-portrait-amelia.jpg",
    alt: "Demo portrait — Amelia Hughes (placeholder, not a real Mirori client)",
    authorName: "Amelia Hughes",
    designation: "Birthday Celebration Host",
    company: null,
    quote:
      "Everyone was still talking about the booth the next day. Mirori brought energy and polish to the whole evening.",
    eventType: "birthday",
    sortOrder: 5,
  },
];

function mediaRefFromAsset(assetId, alt) {
  return {
    _type: "mediaRef",
    source: "sanity",
    sanityImage: {
      _type: "image",
      asset: { _type: "reference", _ref: assetId },
      alt,
    },
  };
}

async function ensurePortrait(entry) {
  const abs = resolve(process.cwd(), entry.file);
  if (!existsSync(abs)) throw new Error(`Missing portrait: ${entry.file}`);

  const existing = await client.fetch(
    `*[_type == "sanity.imageAsset" && originalFilename == $filename][0]{_id}`,
    { filename: entry.filename },
  );
  if (existing?._id) return mediaRefFromAsset(existing._id, entry.alt);

  const uploaded = await client.assets.upload("image", createReadStream(abs), {
    filename: entry.filename,
    contentType: "image/jpeg",
  });
  return mediaRefFromAsset(uploaded._id, entry.alt);
}

async function main() {
  console.log(`Restoring demo testimonials → ${projectId}/${dataset}`);

  const refs = [];
  for (const entry of PORTRAITS) {
    const customerImage = await ensurePortrait(entry);
    const doc = {
      _id: entry.id,
      _type: "testimonial",
      authorName: entry.authorName,
      designation: entry.designation,
      company: entry.company,
      quote: entry.quote,
      rating: 5,
      eventType: entry.eventType,
      approvalStatus: "approved",
      featured: true,
      sortOrder: entry.sortOrder,
      customerImage,
      externalUrl: entry.externalUrl ?? null,
      ctaLabel: entry.ctaLabel ?? null,
      source: "direct",
    };
    await client.createOrReplace(doc);
    refs.push({
      _type: "reference",
      _key: `hp-t-${entry.sortOrder}`,
      _ref: entry.id,
      _weak: true,
    });
    console.log(`  ✓ ${entry.id} (${entry.authorName})`);
  }

  const homepage = await client.fetch(
    `*[_type == "homepage" && _id == "homepage"][0]{ _id, sections }`,
  );
  if (!homepage?._id) {
    throw new Error("Homepage singleton not found");
  }

  const sections = Array.isArray(homepage.sections) ? [...homepage.sections] : [];
  const idx = sections.findIndex((s) => s?._type === "testimonialsSection");
  const sectionDoc = {
    _type: "testimonialsSection",
    _key: sections[idx]?._key || "testimonials",
    visible: true,
    heading: sections[idx]?.heading || "Kind Words, Lasting Impressions.",
    description:
      sections[idx]?.description ||
      "Real experiences from the people who make every Mirori moment special.",
    maxItems: 6,
    testimonials: refs,
  };

  if (idx >= 0) {
    sections[idx] = { ...sections[idx], ...sectionDoc };
  } else {
    // Insert before enquiry if present, otherwise append
    const enquiryIdx = sections.findIndex((s) => s?._type === "enquirySection");
    if (enquiryIdx >= 0) sections.splice(enquiryIdx, 0, sectionDoc);
    else sections.push(sectionDoc);
  }

  await client
    .patch("homepage")
    .set({ sections })
    .commit({ autoGenerateArrayKeys: false });

  console.log("  ✓ homepage testimonials section visible + wired");
  console.log("Done. Hard-refresh / after Studio publish revalidation if needed.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
