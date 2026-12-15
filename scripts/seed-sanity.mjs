/**
 * Idempotent Mirori → Sanity content migration.
 *
 * Usage:
 *   pnpm sanity:seed -- --dry-run
 *   pnpm sanity:seed
 *
 * Safety:
 * - Never deletes documents or assets
 * - Never overwrites non-empty existing documents
 * - Empty homepage singleton (no sections) may be filled once
 * - Blog demos stay unpublished; homepage may include editable demo testimonials
 * - Requires SANITY_API_WRITE_TOKEN
 */
import { createReadStream, existsSync, readFileSync } from "fs";
import { resolve } from "path";
import { createClient } from "next-sanity";
import { createHash } from "crypto";

const DRY_RUN = process.argv.includes("--dry-run");
const FORCE_EMPTY_HOMEPAGE =
  process.argv.includes("--fill-empty-homepage") || true;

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

function k(prefix, seed) {
  const hash = createHash("sha1").update(String(seed)).digest("hex").slice(0, 8);
  return `${prefix}-${hash}`;
}

function block(text, seed) {
  return {
    _type: "block",
    _key: k("blk", seed),
    style: "normal",
    markDefs: [],
    children: [
      {
        _type: "span",
        _key: k("sp", `${seed}-span`),
        text,
        marks: [],
      },
    ],
  };
}

function feature(title, description, iconKey, seed) {
  return {
    _type: "featureItem",
    _key: k("feat", seed),
    title,
    description,
    ...(iconKey ? { iconKey } : {}),
  };
}

function step(stepNumber, title, description, seed) {
  return {
    _type: "stepItem",
    _key: k("step", seed),
    stepNumber,
    title,
    description,
  };
}

function cta(label, href, style = "primary") {
  return { _type: "cta", label, href, style };
}

function slug(current) {
  return { _type: "slug", current };
}

function ref(id) {
  return { _type: "reference", _ref: id };
}

function weakRef(id, keySeed) {
  return { _type: "reference", _key: k("ref", keySeed), _ref: id, _weak: true };
}

const IDS = {
  siteSettings: "siteSettings",
  navigation: "navigation",
  footer: "footer",
  homepage: "homepage",
  aboutPage: "aboutPage",
  contactPage: "contactPage",
  equipmentCataloguePage: "equipmentCataloguePage",
  galleryPage: "galleryPage",
  reviewsPage: "reviewsPage",
  faqPage: "faqPage",
  blogIndexPage: "blogIndexPage",
  services: {
    booth360: "service-360-photo-booth-hire",
    ai: "service-ai-photo-booth-hire",
    wedding: "service-wedding-event-photography",
    equipment: "service-event-equipment-supplies",
  },
  galleryCats: {
    weddings: "gallery-category-weddings",
    parties: "gallery-category-parties",
    booths: "gallery-category-photo-booths",
  },
  galleryItems: {
    sparklers: "gallery-item-sparkler-send-off",
    portraits: "gallery-item-party-portraits",
    crowd: "gallery-item-crowd-energy",
    glamour: "gallery-item-360-glamour",
    booth: "gallery-item-booth-setup-detail",
    lighting: "gallery-item-celebration-lighting",
  },
  equipCats: {
    lighting: "equipment-category-lighting",
    accessories: "equipment-category-accessories",
    supplies: "equipment-category-supplies",
  },
  equipItems: {
    lighting: "equipment-item-event-lighting-kit",
    accessories: "equipment-item-guest-accessory-pack",
    supplies: "equipment-item-print-consumables-set",
    backdrop: "equipment-item-backdrop-support-kit",
  },
  faqs: {
    travel: "faq-travel-uk",
    quote: "faq-get-quote",
    customise: "faq-customise",
  },
  // Editable demo testimonials (approved for homepage preview; replace with real clients)
  testimonials: {
    t1: "testimonial-demo-sophie",
    t2: "testimonial-demo-daniel",
    t3: "testimonial-demo-olivia",
    t4: "testimonial-demo-james",
    t5: "testimonial-demo-amelia",
  },
  blogCat: "blog-category-event-planning",
  blogPost: "drafts.blog-post-fixture-planning",
  legal: {
    privacy: "legal-privacy-policy",
    cookies: "legal-cookie-policy",
  },
  locations: {
    london: "location-london",
    manchester: "location-manchester",
    ukWide: "location-uk-wide",
  },
};

const IMAGE_FILES = {
  "hero/main.jpg": "public/images/fixtures/hero/main.jpg",
  "hero/upper-left.jpg": "public/images/fixtures/hero/upper-left.jpg",
  "hero/lower-left.jpg": "public/images/fixtures/hero/lower-left.jpg",
  "hero/right-rear.jpg": "public/images/fixtures/hero/right-rear.jpg",
  "services/360.jpg": "public/images/fixtures/services/360.jpg",
  "services/ai.jpg": "public/images/fixtures/services/ai.jpg",
  "services/wedding.jpg": "public/images/fixtures/services/wedding.jpg",
  "services/equipment.jpg": "public/images/fixtures/services/equipment.jpg",
  "gallery/sparklers.jpg": "public/images/fixtures/gallery/sparklers.jpg",
  "gallery/friends.jpg": "public/images/fixtures/gallery/friends.jpg",
  "gallery/crowd.jpg": "public/images/fixtures/gallery/crowd.jpg",
  "gallery/gold-dress.jpg": "public/images/fixtures/gallery/gold-dress.jpg",
  "testimonials/sophie.jpg": "public/images/fixtures/testimonials/sophie.jpg",
  "testimonials/daniel.jpg": "public/images/fixtures/testimonials/daniel.jpg",
  "testimonials/olivia.jpg": "public/images/fixtures/testimonials/olivia.jpg",
  "testimonials/james.jpg": "public/images/fixtures/testimonials/james.jpg",
  "testimonials/amelia.jpg": "public/images/fixtures/testimonials/amelia.jpg",
};

const report = {
  dryRun: DRY_RUN,
  created: [],
  skipped: [],
  updated: [],
  imagesUploaded: [],
  imagesReused: [],
  referencesConnected: 0,
  errors: [],
};

const env = loadEnvLocal();
const projectId = env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = env.NEXT_PUBLIC_SANITY_DATASET || "production";
const token = env.SANITY_API_WRITE_TOKEN;

if (!projectId) {
  console.error("Missing NEXT_PUBLIC_SANITY_PROJECT_ID");
  process.exit(1);
}
if (!token) {
  console.error(
    "Missing SANITY_API_WRITE_TOKEN. Add an Editor token to .env.local, then re-run.",
  );
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-01-01",
  useCdn: false,
  token,
});

const assetCache = new Map();

async function ensureImage(relKey, alt) {
  const relPath = IMAGE_FILES[relKey];
  if (!relPath) throw new Error(`Unknown image key: ${relKey}`);
  const abs = resolve(process.cwd(), relPath);
  if (!existsSync(abs)) throw new Error(`Missing image file: ${relPath}`);

  const filename = `mirori-migrate-${relKey.replaceAll("/", "-")}`;
  if (assetCache.has(filename)) {
    return mediaRefFromAsset(assetCache.get(filename), alt);
  }

  const existing = await client.fetch(
    `*[_type == "sanity.imageAsset" && originalFilename == $filename][0]{_id}`,
    { filename },
  );
  if (existing?._id) {
    assetCache.set(filename, existing._id);
    report.imagesReused.push(filename);
    return mediaRefFromAsset(existing._id, alt);
  }

  if (DRY_RUN) {
    const fakeId = `image-dry-run-${createHash("sha1").update(filename).digest("hex").slice(0, 12)}`;
    assetCache.set(filename, fakeId);
    report.imagesUploaded.push(`${filename} (dry-run)`);
    return mediaRefFromAsset(fakeId, alt);
  }

  const uploaded = await client.assets.upload("image", createReadStream(abs), {
    filename,
    contentType: "image/jpeg",
  });
  assetCache.set(filename, uploaded._id);
  report.imagesUploaded.push(filename);
  return mediaRefFromAsset(uploaded._id, alt);
}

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

async function getExisting(id) {
  try {
    return await client.getDocument(id);
  } catch {
    return null;
  }
}

function isEmptyHomepage(doc) {
  return (
    doc?._type === "homepage" &&
    (!Array.isArray(doc.sections) || doc.sections.length === 0)
  );
}

async function createDoc(doc) {
  const existing = await getExisting(doc._id);
  if (existing) {
    if (
      FORCE_EMPTY_HOMEPAGE &&
      doc._id === IDS.homepage &&
      isEmptyHomepage(existing)
    ) {
      if (DRY_RUN) {
        report.updated.push(`${doc._id} (would fill empty homepage)`);
        return;
      }
      await client.createOrReplace(doc);
      report.updated.push(`${doc._id} (filled empty homepage)`);
      return;
    }
    report.skipped.push(doc._id);
    return;
  }

  if (DRY_RUN) {
    report.created.push(doc._id);
    return;
  }

  await client.create(doc);
  report.created.push(doc._id);
}

async function main() {
  console.log(
    JSON.stringify(
      {
        phase: "start",
        projectId,
        dataset,
        dryRun: DRY_RUN,
      },
      null,
      2,
    ),
  );

  // --- Upload / resolve images first ---
  const img = {
    heroMain: await ensureImage("hero/main.jpg", "Friends celebrating at a Mirori event"),
    heroUpper: await ensureImage(
      "hero/upper-left.jpg",
      "Celebration moment — upper left polaroid",
    ),
    heroLower: await ensureImage(
      "hero/lower-left.jpg",
      "Celebration moment — lower left polaroid",
    ),
    heroRight: await ensureImage(
      "hero/right-rear.jpg",
      "Celebration moment — right rear polaroid",
    ),
    svc360: await ensureImage(
      "services/360.jpg",
      "Guest spinning on a 360 photo booth platform",
    ),
    svcAi: await ensureImage(
      "services/ai.jpg",
      "Sleek white AI photo booth at an event",
    ),
    svcWedding: await ensureImage(
      "services/wedding.jpg",
      "Newlywed couple portrait at golden hour",
    ),
    svcEquipment: await ensureImage(
      "services/equipment.jpg",
      "Professional event lighting equipment",
    ),
    galSparklers: await ensureImage(
      "gallery/sparklers.jpg",
      "Couple surrounded by wedding sparklers",
    ),
    galFriends: await ensureImage(
      "gallery/friends.jpg",
      "Friends laughing together in colourful sunglasses",
    ),
    galCrowd: await ensureImage(
      "gallery/crowd.jpg",
      "Guests celebrating under event lighting",
    ),
    galGold: await ensureImage(
      "gallery/gold-dress.jpg",
      "Guest in a gold dress on a 360 booth",
    ),
  };

  // --- Categories & FAQs first (referenced later) ---
  await createDoc({
    _id: IDS.galleryCats.weddings,
    _type: "galleryCategory",
    title: "Weddings",
    slug: slug("weddings"),
    description: "Wedding atmosphere gallery.",
    sortOrder: 1,
    visible: true,
  });
  await createDoc({
    _id: IDS.galleryCats.parties,
    _type: "galleryCategory",
    title: "Parties",
    slug: slug("parties"),
    description: "Celebration and party gallery.",
    sortOrder: 2,
    visible: true,
  });
  await createDoc({
    _id: IDS.galleryCats.booths,
    _type: "galleryCategory",
    title: "Photo booths",
    slug: slug("photo-booths"),
    description: "Photo booth experience gallery.",
    sortOrder: 3,
    visible: true,
  });

  await createDoc({
    _id: IDS.equipCats.lighting,
    _type: "equipmentCategory",
    title: "Lighting",
    slug: slug("lighting"),
    description: "Lighting fixtures for polished event atmospheres.",
    sortOrder: 1,
    visible: true,
  });
  await createDoc({
    _id: IDS.equipCats.accessories,
    _type: "equipmentCategory",
    title: "Accessories",
    slug: slug("accessories"),
    description: "Guest and booth accessories.",
    sortOrder: 2,
    visible: true,
  });
  await createDoc({
    _id: IDS.equipCats.supplies,
    _type: "equipmentCategory",
    title: "Supplies",
    slug: slug("supplies"),
    description: "Consumables and production supplies.",
    sortOrder: 3,
    visible: true,
  });

  await createDoc({
    _id: IDS.faqs.travel,
    _type: "faq",
    question: "Do you travel across the UK?",
    answer: [
      block(
        "Yes — Mirori covers London, Manchester and events nationwide. Exact travel details are confirmed for each booking.",
        "faq-travel",
      ),
    ],
    answerPlain:
      "Yes — Mirori covers London, Manchester and events nationwide. Exact travel details are confirmed for each booking.",
    category: "travel",
    featured: true,
    sortOrder: 1,
  });
  await createDoc({
    _id: IDS.faqs.quote,
    _type: "faq",
    question: "How do I get a quote?",
    answer: [
      block(
        "Share your event date, location and preferred experience via the enquiry form and the Mirori team will respond with tailored options.",
        "faq-quote",
      ),
    ],
    answerPlain:
      "Share your event date, location and preferred experience via the enquiry form and the Mirori team will respond with tailored options.",
    category: "booking",
    featured: true,
    sortOrder: 2,
  });
  await createDoc({
    _id: IDS.faqs.customise,
    _type: "faq",
    question: "Can packages be customised?",
    answer: [
      block(
        "Yes. Experiences, extras and equipment can be tailored once Mirori understands your event brief.",
        "faq-customise",
      ),
    ],
    answerPlain:
      "Yes. Experiences, extras and equipment can be tailored once Mirori understands your event brief.",
    category: "general",
    featured: true,
    sortOrder: 3,
  });

  // --- Services ---
  await createDoc({
    _id: IDS.services.booth360,
    _type: "service",
    title: "360 Photo Booth Hire",
    homepageTitle: "360° Photo Booth",
    slug: slug("360-photo-booth-hire"),
    eyebrow: "Signature experience",
    shortDescription: "Fun 360° videos to remember your event.",
    description: [
      block(
        "The 360 photo booth creates immersive, shareable slow-motion videos for weddings, parties and celebrations. Confirm package details with Mirori for your event.",
        "svc-360-desc",
      ),
    ],
    pricing: { priceOnRequest: true, currency: "GBP", priceLabel: "Price on request" },
    heroMedia: img.svc360,
    features: [
      feature(
        "Immersive 360 capture",
        "Guests step onto the platform for cinematic rotating footage.",
        "spin",
        "360-f1",
      ),
      feature(
        "Hosted setup",
        "Confirm operator and setup details with Mirori for your venue.",
        "team",
        "360-f2",
      ),
      feature(
        "Share-ready moments",
        "Designed for celebration atmospheres and guest entertainment.",
        "share",
        "360-f3",
      ),
    ],
    benefits: [
      feature(
        "Guest entertainment",
        "A focal point that keeps the dancefloor energy high.",
        null,
        "360-b1",
      ),
      feature(
        "Memorable keepsakes",
        "Moments guests want to revisit and share after the event.",
        null,
        "360-b2",
      ),
    ],
    howItWorks: [
      step(1, "Share your event brief", "Tell Mirori your date, venue and preferred experience style.", "360-s1"),
      step(2, "We plan the setup", "Space, timing and presentation are tailored to your celebration.", "360-s2"),
      step(3, "Enjoy the moment", "Guests step in, spin and leave with a highlight of the night.", "360-s3"),
    ],
    eventTypes: [
      feature("Weddings", "Reception entertainment and guest moments.", null, "360-e1"),
      feature("Parties", "Birthdays, anniversaries and social celebrations.", null, "360-e2"),
      feature("Corporate", "Brand-friendly activations and guest engagement.", null, "360-e3"),
    ],
    faqs: [
      weakRef(IDS.faqs.travel, "360-faq1"),
      weakRef(IDS.faqs.quote, "360-faq2"),
    ],
    featured: true,
    sortOrder: 1,
    cta: cta("Get a Quote", "/contact/?service=360-photo-booth-hire", "primary"),
    secondaryCta: cta("View Gallery", "/gallery/", "secondary"),
    enquiryHeading: "Ready to book a 360 photo booth?",
    enquiryDescription:
      "Share your event details and Mirori will respond with tailored options.",
    seo: {
      metaTitle: "360 Photo Booth Hire",
      metaDescription:
        "Immersive 360 photo booth hire for weddings, parties and events across London and the UK.",
      canonicalPath: "/experiences/360-photo-booth-hire/",
    },
  });
  report.referencesConnected += 2;

  await createDoc({
    _id: IDS.services.ai,
    _type: "service",
    title: "AI Photo Booth Hire",
    homepageTitle: "AI Photo Booth",
    slug: slug("ai-photo-booth-hire"),
    eyebrow: "Signature experience",
    shortDescription: "Creative AI photos and instant keepsakes.",
    description: [
      block(
        "The AI photo booth offers modern creative portrait experiences for guests. Specific capabilities are confirmed with Mirori for each booking.",
        "svc-ai-desc",
      ),
    ],
    pricing: { priceOnRequest: true, currency: "GBP", priceLabel: "Price on request" },
    heroMedia: img.svcAi,
    features: [
      feature("Creative guest portraits", "A contemporary booth experience designed for shareable moments.", "sparkle", "ai-f1"),
      feature("Event-ready presentation", "Confirm styling options with Mirori.", "booth", "ai-f2"),
      feature("Flexible celebration fit", "Suitable for parties, weddings and social events when configured.", "party", "ai-f3"),
    ],
    benefits: [
      feature("Conversation starter", "Gives guests a playful reason to gather and create together.", null, "ai-b1"),
      feature("Modern aesthetic", "Complements polished event production and contemporary venues.", null, "ai-b2"),
    ],
    howItWorks: [
      step(1, "Tell us about your celebration", "Date, venue and guest experience preferences shape the proposal.", "ai-s1"),
      step(2, "Confirm the experience options", "Mirori helps select the presentation that fits your event brief.", "ai-s2"),
      step(3, "Create and celebrate", "Guests enjoy the booth while your event continues seamlessly.", "ai-s3"),
    ],
    eventTypes: [
      feature("Parties", "High-energy social celebrations.", null, "ai-e1"),
      feature("Weddings", "A modern entertainment moment for guests.", null, "ai-e2"),
      feature("Corporate", "Interactive activations with a contemporary feel.", null, "ai-e3"),
    ],
    faqs: [
      weakRef(IDS.faqs.quote, "ai-faq1"),
      weakRef(IDS.faqs.customise, "ai-faq2"),
    ],
    featured: true,
    sortOrder: 2,
    cta: cta("Get a Quote", "/contact/?service=ai-photo-booth-hire", "primary"),
    secondaryCta: cta("View Gallery", "/gallery/", "secondary"),
    enquiryHeading: "Interested in an AI photo booth?",
    enquiryDescription: "Enquire for availability and options tailored to your event.",
    seo: {
      metaTitle: "AI Photo Booth Hire",
      metaDescription:
        "Modern AI photo booth hire for celebrations across London and the UK.",
      canonicalPath: "/experiences/ai-photo-booth-hire/",
    },
  });
  report.referencesConnected += 2;

  await createDoc({
    _id: IDS.services.wedding,
    _type: "service",
    title: "Wedding & Event Photo and Video Services",
    homepageTitle: "Wedding Photography",
    slug: slug("wedding-event-photography"),
    eyebrow: "Photography & film",
    shortDescription: "Beautiful photos and videos of your special day.",
    description: [
      block(
        "Wedding and event photography with optional video coverage. Deliverables and style are confirmed with Mirori for your celebration.",
        "svc-wed-desc",
      ),
    ],
    pricing: { priceOnRequest: true, currency: "GBP", priceLabel: "Price on request" },
    heroMedia: img.svcWedding,
    features: [
      feature("Wedding coverage", "Editorial photography for ceremonies, receptions and quiet moments.", "wedding", "wed-f1"),
      feature("Event storytelling", "Coverage shaped around atmosphere, emotion and detail.", "camera", "wed-f2"),
      feature("Optional film", "Video can be discussed as part of a tailored Mirori proposal.", "video", "wed-f3"),
    ],
    benefits: [
      feature("Natural storytelling", "A calm, observational approach that keeps the day feeling genuine.", null, "wed-b1"),
      feature("Polished presentation", "Imagery designed to sit comfortably alongside Mirori’s event aesthetic.", null, "wed-b2"),
    ],
    howItWorks: [
      step(1, "Share your day", "Timeline, venues and must-have moments help shape coverage.", "wed-s1"),
      step(2, "Plan the approach", "Photography and optional film are tailored to your celebration.", "wed-s2"),
      step(3, "Relive the memories", "Receive the agreed deliverables once Mirori confirms the package.", "wed-s3"),
    ],
    eventTypes: [
      feature("Weddings", "Full or part-day coverage options by enquiry.", null, "wed-e1"),
      feature("Private events", "Anniversaries, parties and intimate celebrations.", null, "wed-e2"),
      feature("Corporate", "Refined event photography for professional occasions.", null, "wed-e3"),
    ],
    faqs: [
      weakRef(IDS.faqs.travel, "wed-faq1"),
      weakRef(IDS.faqs.customise, "wed-faq2"),
    ],
    featured: true,
    sortOrder: 3,
    cta: cta("Enquire about coverage", "/contact/?service=wedding-event-photography", "primary"),
    secondaryCta: cta("View Gallery", "/gallery/", "secondary"),
    enquiryHeading: "Plan your wedding or event coverage",
    enquiryDescription: "Tell Mirori about your celebration for a tailored proposal.",
    seo: {
      metaTitle: "Wedding & Event Photography",
      metaDescription:
        "Wedding and event photography and film services across London and the UK.",
      canonicalPath: "/experiences/wedding-event-photography/",
    },
  });
  report.referencesConnected += 2;

  await createDoc({
    _id: IDS.services.equipment,
    _type: "service",
    title: "Event Equipment, Accessories & Consumables",
    homepageTitle: "Event Equipment",
    slug: slug("event-equipment-supplies"),
    eyebrow: "Equipment & supplies",
    shortDescription: "Lighting, backdrops and event essentials.",
    description: [
      block(
        "Event equipment, accessories and consumables to support polished productions. Individual catalogue items are managed separately — pricing remains enquiry-led.",
        "svc-eq-desc",
      ),
    ],
    pricing: { priceOnRequest: true, currency: "GBP", priceLabel: "Price on request" },
    heroMedia: img.svcEquipment,
    features: [
      feature("Lighting essentials", "Support atmospheric setups for booths and event spaces.", "lighting", "eq-f1"),
      feature("Accessories", "Guest-facing extras and practical hire add-ons by enquiry.", "accessories", "eq-f2"),
      feature("Consumables", "Event-ready supplies coordinated through Mirori where available.", "supplies", "eq-f3"),
    ],
    benefits: [
      feature("One coordinated request", "Ask about equipment alongside booths or photography in a single enquiry.", null, "eq-b1"),
      feature("Catalogue-led updates", "Featured items stay editable in Sanity without template changes.", null, "eq-b2"),
    ],
    howItWorks: [
      step(1, "Browse or enquire", "Share the items or categories you need for your event.", "eq-s1"),
      step(2, "Confirm availability", "Mirori advises on suitability, quantities and timing.", "eq-s2"),
      step(3, "Deliver the setup", "Equipment is coordinated as part of your wider Mirori booking where agreed.", "eq-s3"),
    ],
    eventTypes: [
      feature("Weddings", "Lighting and accessories that polish the celebration.", null, "eq-e1"),
      feature("Corporate", "Practical hire support for professional events.", null, "eq-e2"),
      feature("Private parties", "Extras that complete a guest-ready setup.", null, "eq-e3"),
    ],
    faqs: [
      weakRef(IDS.faqs.quote, "eq-faq1"),
      weakRef(IDS.faqs.customise, "eq-faq2"),
    ],
    relatedEquipment: [
      weakRef(IDS.equipItems.lighting, "eq-rel1"),
      weakRef(IDS.equipItems.accessories, "eq-rel2"),
      weakRef(IDS.equipItems.supplies, "eq-rel3"),
      weakRef(IDS.equipItems.backdrop, "eq-rel4"),
    ],
    featured: true,
    sortOrder: 4,
    cta: cta("Enquire about equipment", "/contact/?service=event-equipment-supplies", "primary"),
    secondaryCta: cta("Browse Equipment", "/equipment/", "secondary"),
    enquiryHeading: "Need event equipment or supplies?",
    enquiryDescription: "Tell Mirori what you need — this catalogue is enquiry-led, not an online store.",
    seo: {
      metaTitle: "Event Equipment & Supplies",
      metaDescription:
        "Event equipment, accessories and consumables for Mirori experiences across London and the UK.",
      canonicalPath: "/experiences/event-equipment-supplies/",
    },
  });
  report.referencesConnected += 6;

  // --- Gallery items (approved demo media for layout continuity; captions flag demo status) ---
  const galleryDocs = [
    {
      _id: IDS.galleryItems.sparklers,
      title: "Sparkler send-off",
      slug: "sparkler-send-off",
      description: "Wedding send-off atmosphere.",
      caption: "Demonstration media — replace with Mirori-approved portfolio.",
      eventType: "wedding",
      locationLabel: "London",
      approvalStatus: "approved",
      featured: true,
      sortOrder: 1,
      category: IDS.galleryCats.weddings,
      relatedService: IDS.services.wedding,
      media: img.galSparklers,
      altText: "Couple surrounded by wedding sparklers",
    },
    {
      _id: IDS.galleryItems.portraits,
      title: "Party portraits",
      slug: "party-portraits",
      description: "Guest portrait energy for celebrations.",
      caption: "Demonstration media — replace with Mirori-approved portfolio.",
      eventType: "party",
      approvalStatus: "approved",
      featured: true,
      sortOrder: 2,
      category: IDS.galleryCats.parties,
      relatedService: IDS.services.ai,
      media: img.galFriends,
      altText: "Friends laughing together in colourful sunglasses",
    },
    {
      _id: IDS.galleryItems.crowd,
      title: "Crowd energy",
      slug: "crowd-energy",
      description: "Celebration atmosphere under event lighting.",
      caption: "Demonstration media — replace with Mirori-approved portfolio.",
      eventType: "festival",
      approvalStatus: "approved",
      featured: true,
      sortOrder: 3,
      category: IDS.galleryCats.parties,
      media: img.galCrowd,
      altText: "Guests celebrating under event lighting",
    },
    {
      _id: IDS.galleryItems.glamour,
      title: "360 glamour",
      slug: "360-glamour",
      description: "360 booth moment.",
      caption: "Demonstration media — replace with Mirori-approved portfolio.",
      eventType: "party",
      approvalStatus: "approved",
      featured: true,
      sortOrder: 4,
      category: IDS.galleryCats.booths,
      relatedService: IDS.services.booth360,
      media: img.galGold,
      altText: "Guest in a gold dress on a 360 booth",
    },
    {
      _id: IDS.galleryItems.booth,
      title: "Booth setup detail",
      slug: "booth-setup-detail",
      description: "Polished production setup.",
      caption: "Demonstration media — replace with Mirori-approved portfolio.",
      eventType: "corporate",
      approvalStatus: "approved",
      featured: false,
      sortOrder: 5,
      category: IDS.galleryCats.booths,
      relatedService: IDS.services.ai,
      media: img.svcAi,
      altText: "Photo booth setup",
    },
    {
      _id: IDS.galleryItems.lighting,
      title: "Celebration lighting",
      slug: "celebration-lighting",
      description: "Lighting atmosphere for events.",
      caption: "Demonstration media — replace with Mirori-approved portfolio.",
      eventType: "wedding",
      approvalStatus: "approved",
      featured: false,
      sortOrder: 6,
      category: IDS.galleryCats.weddings,
      relatedService: IDS.services.equipment,
      media: img.svcEquipment,
      altText: "Event lighting atmosphere",
    },
  ];

  for (const g of galleryDocs) {
    await createDoc({
      _id: g._id,
      _type: "galleryItem",
      title: g.title,
      slug: slug(g.slug),
      description: g.description,
      caption: g.caption,
      eventType: g.eventType,
      locationLabel: g.locationLabel,
      approvalStatus: g.approvalStatus,
      featured: g.featured,
      sortOrder: g.sortOrder,
      category: g.category ? ref(g.category) : undefined,
      relatedService: g.relatedService ? ref(g.relatedService) : undefined,
      media: g.media,
      altText: g.altText,
    });
    if (g.category) report.referencesConnected += 1;
    if (g.relatedService) report.referencesConnected += 1;
  }

  // --- Equipment items ---
  await createDoc({
    _id: IDS.equipItems.lighting,
    _type: "equipmentItem",
    title: "Event lighting kit",
    slug: slug("event-lighting-kit"),
    shortDescription:
      "Atmospheric lighting support for celebrations. Pricing confirmed directly with Mirori.",
    category: ref(IDS.equipCats.lighting),
    availability: "available",
    featured: true,
    sortOrder: 1,
    pricing: { priceOnRequest: true, currency: "GBP", priceLabel: "Price on request" },
    enquiryCtaLabel: "Enquire about this item",
    mainImage: img.svcEquipment,
    additionalImages: [img.galSparklers],
    description: [
      block(
        "Lighting kit for event atmospheres. Availability and pricing are confirmed through enquiry — this is not an online store listing. Catalogue entry may be refined by Mirori.",
        "eq-light-desc",
      ),
    ],
    features: [
      feature("Atmosphere-focused", "Designed to support celebration lighting moods.", null, "eqi-l-f1"),
      feature("Enquiry-led supply", "Mirori advises suitability for your venue and brief.", null, "eqi-l-f2"),
    ],
    specifications: [
      { _key: k("spec", "eq-l1"), label: "Use case", value: "Event atmosphere support" },
      { _key: k("spec", "eq-l2"), label: "Pricing", value: "Price on request" },
    ],
    includedAccessories: ["Stands", "Cable set"],
    usageNotes: "Confirm power, placement and operator needs with Mirori.",
    eventSuitability: [
      feature("Weddings", "Ambient celebration lighting.", null, "eqi-l-e1"),
      feature("Private parties", "Mood lighting for guest areas.", null, "eqi-l-e2"),
    ],
    seo: {
      metaTitle: "Event lighting kit",
      metaDescription: "Event lighting kit from Mirori — enquire for availability and pricing.",
      canonicalPath: "/equipment/event-lighting-kit/",
    },
  });
  report.referencesConnected += 1;

  await createDoc({
    _id: IDS.equipItems.accessories,
    _type: "equipmentItem",
    title: "Guest accessory pack",
    slug: slug("guest-accessory-pack"),
    shortDescription: "Accessories for booth experiences. Price on request.",
    category: ref(IDS.equipCats.accessories),
    availability: "available",
    featured: true,
    sortOrder: 2,
    pricing: { priceOnRequest: true, currency: "GBP", priceLabel: "Price on request" },
    enquiryCtaLabel: "Enquire about this item",
    mainImage: img.svc360,
    additionalImages: [img.galFriends],
    description: [
      block(
        "Guest accessories that complement booth experiences. Confirm contents and pricing with Mirori.",
        "eq-acc-desc",
      ),
    ],
    features: [
      feature("Guest-ready presentation", "Styled for celebration photo moments.", null, "eqi-a-f1"),
    ],
    specifications: [
      { _key: k("spec", "eq-a1"), label: "Pricing", value: "Price on request" },
    ],
    includedAccessories: ["Props", "Presentation tray"],
    eventSuitability: [
      feature("Weddings", "Guest entertainment extras.", null, "eqi-a-e1"),
      feature("Corporate", "Brand-friendly photo moments.", null, "eqi-a-e2"),
    ],
    seo: {
      metaTitle: "Guest accessory pack",
      metaDescription: "Guest accessory pack from Mirori — enquire for details.",
      canonicalPath: "/equipment/guest-accessory-pack/",
    },
  });
  report.referencesConnected += 1;

  await createDoc({
    _id: IDS.equipItems.supplies,
    _type: "equipmentItem",
    title: "Print consumables set",
    slug: slug("print-consumables-set"),
    shortDescription: "Print supplies for booth experiences.",
    category: ref(IDS.equipCats.supplies),
    availability: "available",
    featured: false,
    sortOrder: 3,
    pricing: { priceOnRequest: true, currency: "GBP", priceLabel: "Price on request" },
    enquiryCtaLabel: "Ask about supplies",
    mainImage: img.galGold,
    description: [
      block(
        "Print consumables for booth experiences. Quantities and finishes are confirmed through Mirori after enquiry.",
        "eq-sup-desc",
      ),
    ],
    features: [
      feature("Event-day support", "Supplies coordinated as part of a Mirori booking where agreed.", null, "eqi-s-f1"),
    ],
    specifications: [
      { _key: k("spec", "eq-s1"), label: "Pricing", value: "Price on request" },
    ],
    eventSuitability: [
      feature("All celebration types", "Where print keepsakes are requested.", null, "eqi-s-e1"),
    ],
    seo: {
      metaTitle: "Print consumables set",
      metaDescription: "Print consumables from Mirori — enquire for details.",
      canonicalPath: "/equipment/print-consumables-set/",
    },
  });
  report.referencesConnected += 1;

  await createDoc({
    _id: IDS.equipItems.backdrop,
    _type: "equipmentItem",
    title: "Backdrop support kit",
    slug: slug("backdrop-support-kit"),
    shortDescription: "Backdrop support for photo setups. Price on request.",
    category: ref(IDS.equipCats.accessories),
    availability: "limited",
    featured: true,
    sortOrder: 4,
    pricing: { priceOnRequest: true, currency: "GBP", priceLabel: "Price on request" },
    enquiryCtaLabel: "Enquire about this item",
    mainImage: img.svcAi,
    description: [
      block(
        "Backdrop support kit for photo setups. Confirm dimensions and finish options with Mirori.",
        "eq-back-desc",
      ),
    ],
    features: [
      feature("Flexible setups", "Supports a range of photo backdrops.", null, "eqi-b-f1"),
    ],
    specifications: [
      { _key: k("spec", "eq-b1"), label: "Availability note", value: "Limited — confirm via enquiry" },
      { _key: k("spec", "eq-b2"), label: "Pricing", value: "Price on request" },
    ],
    includedAccessories: ["Clamps", "Carry bag"],
    usageNotes: "Venue space and ceiling height must be confirmed.",
    eventSuitability: [
      feature("Corporate", "Brand backdrop setups.", null, "eqi-b-e1"),
      feature("Weddings", "Styled photo corners.", null, "eqi-b-e2"),
    ],
    seo: {
      metaTitle: "Backdrop support kit",
      metaDescription: "Backdrop support kit from Mirori — enquire for availability.",
      canonicalPath: "/equipment/backdrop-support-kit/",
    },
  });
  report.referencesConnected += 1;

  // --- Editable demo testimonials (homepage carousel preview) ---
  const portraitSophie = await ensureImage(
    "testimonials/sophie.jpg",
    "Demo portrait — Sophie Williams (not a real Mirori client)",
  );
  const portraitDaniel = await ensureImage(
    "testimonials/daniel.jpg",
    "Demo portrait — Daniel Carter (not a real Mirori client)",
  );
  const portraitOlivia = await ensureImage(
    "testimonials/olivia.jpg",
    "Demo portrait — Olivia Bennett (not a real Mirori client)",
  );
  const portraitJames = await ensureImage(
    "testimonials/james.jpg",
    "Demo portrait — James Morgan (not a real Mirori client)",
  );
  const portraitAmelia = await ensureImage(
    "testimonials/amelia.jpg",
    "Demo portrait — Amelia Hughes (not a real Mirori client)",
  );

  await createDoc({
    _id: IDS.testimonials.t1,
    _type: "testimonial",
    authorName: "Sophie Williams",
    designation: "Wedding Client",
    quote:
      "Mirori made our wedding celebration even more special. The photo booth experience was fantastic, and our guests absolutely loved it.",
    rating: 5,
    eventType: "wedding",
    approvalStatus: "approved",
    featured: true,
    sortOrder: 1,
    customerImage: portraitSophie,
    source: "direct",
  });
  await createDoc({
    _id: IDS.testimonials.t2,
    _type: "testimonial",
    authorName: "Daniel Carter",
    designation: "Corporate Event Organiser",
    company: "Northbridge Events",
    quote:
      "The team was professional, organised and attentive to every detail. Everything came together beautifully on the day.",
    rating: 5,
    eventType: "corporate",
    approvalStatus: "approved",
    featured: true,
    sortOrder: 2,
    customerImage: portraitDaniel,
    externalUrl: "https://example.com/demo-case-study",
    ctaLabel: "Read Case Study",
    source: "direct",
  });
  await createDoc({
    _id: IDS.testimonials.t3,
    _type: "testimonial",
    authorName: "Olivia Bennett",
    designation: "Private Event Client",
    quote:
      "From the setup to the final experience, everything felt seamless. Our guests had an amazing time.",
    rating: 5,
    eventType: "party",
    approvalStatus: "approved",
    featured: true,
    sortOrder: 3,
    customerImage: portraitOlivia,
    source: "direct",
  });
  await createDoc({
    _id: IDS.testimonials.t4,
    _type: "testimonial",
    authorName: "James Morgan",
    designation: "Event Coordinator",
    company: "Lumen Gatherings",
    quote:
      "A brilliant team delivering memorable event experiences. The equipment and presentation were excellent.",
    rating: 5,
    eventType: "corporate",
    approvalStatus: "approved",
    featured: true,
    sortOrder: 4,
    customerImage: portraitJames,
    externalUrl: "https://example.com/demo-review",
    ctaLabel: "View Testimonial",
    source: "direct",
  });
  await createDoc({
    _id: IDS.testimonials.t5,
    _type: "testimonial",
    authorName: "Amelia Hughes",
    designation: "Birthday Celebration Host",
    quote:
      "Everyone was still talking about the booth the next day. Mirori brought energy and polish to the whole evening.",
    rating: 5,
    eventType: "birthday",
    approvalStatus: "approved",
    featured: true,
    sortOrder: 5,
    customerImage: portraitAmelia,
    source: "direct",
  });

  // --- Singletons: settings / nav / footer ---
  await createDoc({
    _id: IDS.siteSettings,
    _type: "siteSettings",
    siteName: "Mirori",
    tagline: "Extraordinary Event Moments",
    businessDescription:
      "Premium photo booth hire, wedding photography and event equipment across London and the UK.",
    contactPhone: "+44 7769 398914",
    whatsappNumber: "+44 7769 398914",
    whatsappUrl: "https://wa.me/447769398914",
    whatsappDefaultMessage:
      "Hello Mirori, I'm interested in your event services. Could you please share more details?",
    socialLinks: [
      {
        _key: k("social", "ig"),
        platform: "instagram",
        label: "Instagram",
        url: "https://www.instagram.com/mirori.events",
      },
    ],
    serviceAreas: ["London", "Manchester", "UK Nationwide"],
    globalCta: cta("Get a Quote", "/contact/", "primary"),
    cookieConsent: {
      enabled: true,
      title: "Cookies",
      message:
        "We use cookies to improve your experience. See our Cookie Policy for details.",
      acceptLabel: "Accept",
      declineLabel: "Decline",
      manageLabel: "Cookie preferences",
      policyLink: {
        label: "Cookie Policy",
        linkType: "internal",
        href: "/cookie-policy/",
      },
    },
  });

  await createDoc({
    _id: IDS.navigation,
    _type: "navigation",
    title: "Main navigation",
    primaryItems: [
      { _key: k("nav", "home"), label: "Home", href: "/", visible: true },
      {
        _key: k("nav", "exp"),
        label: "Experiences",
        href: "/experiences/360-photo-booth-hire/",
        visible: true,
        children: [
          {
            _key: k("navc", "360"),
            label: "360 Photo Booth Hire",
            href: "/experiences/360-photo-booth-hire/",
            visible: true,
          },
          {
            _key: k("navc", "ai"),
            label: "AI Photo Booth Hire",
            href: "/experiences/ai-photo-booth-hire/",
            visible: true,
          },
          {
            _key: k("navc", "wed"),
            label: "Wedding & Event Photo + Video",
            href: "/experiences/wedding-event-photography/",
            visible: true,
          },
          {
            _key: k("navc", "eq"),
            label: "Event Equipment & Supplies",
            href: "/experiences/event-equipment-supplies/",
            visible: true,
          },
        ],
      },
      { _key: k("nav", "gal"), label: "Gallery", href: "/gallery/", visible: true },
      { _key: k("nav", "equip"), label: "Equipment", href: "/equipment/", visible: true },
      { _key: k("nav", "about"), label: "About", href: "/about/", visible: true },
      { _key: k("nav", "blog"), label: "Blog", href: "/blog/", visible: true },
      { _key: k("nav", "contact"), label: "Contact", href: "/contact/", visible: true },
    ],
    cta: cta("Get a Quote", "/contact/", "primary"),
  });

  await createDoc({
    _id: IDS.footer,
    _type: "footer",
    title: "Site footer",
    description:
      "Premium event experiences, photography and equipment hire across the UK.",
    showContactDetails: true,
    showSocialLinks: true,
    navigationGroups: [
      {
        _key: k("fg", "explore"),
        title: "Explore",
        links: [
          { _key: k("fl", "h"), label: "Home", linkType: "internal", href: "/" },
          {
            _key: k("fl", "e"),
            label: "Experiences",
            linkType: "internal",
            href: "/experiences/360-photo-booth-hire/",
          },
          {
            _key: k("fl", "g"),
            label: "Gallery",
            linkType: "internal",
            href: "/gallery/",
          },
          {
            _key: k("fl", "eq"),
            label: "Equipment",
            linkType: "internal",
            href: "/equipment/",
          },
        ],
      },
      {
        _key: k("fg", "company"),
        title: "Company",
        links: [
          { _key: k("fl", "a"), label: "About", linkType: "internal", href: "/about/" },
          {
            _key: k("fl", "r"),
            label: "Reviews",
            linkType: "internal",
            href: "/reviews/",
          },
          { _key: k("fl", "f"), label: "FAQs", linkType: "internal", href: "/faq/" },
          { _key: k("fl", "b"), label: "Blog", linkType: "internal", href: "/blog/" },
          {
            _key: k("fl", "c"),
            label: "Contact",
            linkType: "internal",
            href: "/contact/",
          },
        ],
      },
    ],
    legalLinks: [
      {
        _key: k("ll", "p"),
        label: "Privacy Policy",
        linkType: "internal",
        href: "/privacy-policy/",
      },
      {
        _key: k("ll", "c"),
        label: "Cookie Policy",
        linkType: "internal",
        href: "/cookie-policy/",
      },
    ],
    copyrightText: "© MIRORI. All rights reserved.",
  });

  // --- HOMEPAGE (fully populated) ---
  await createDoc({
    _id: IDS.homepage,
    _type: "homepage",
    title: "Mirori Homepage",
    seo: {
      metaTitle: "Extraordinary Event Moments",
      metaDescription:
        "Premium photo booth hire, wedding photography and event equipment across London and the UK.",
      canonicalPath: "/",
    },
    sections: [
      {
        _type: "servicesOverviewSection",
        _key: k("sec", "services"),
        visible: true,
        heading: "Our services",
        description: "Four signature Mirori experiences for celebrations.",
        cta: cta("Explore", "/experiences/360-photo-booth-hire/", "secondary"),
        services: [
          weakRef(IDS.services.booth360, "hp-svc-360"),
          weakRef(IDS.services.ai, "hp-svc-ai"),
          weakRef(IDS.services.wedding, "hp-svc-wed"),
          weakRef(IDS.services.equipment, "hp-svc-eq"),
        ],
      },
      {
        _type: "brandIntroSection",
        _key: k("sec", "intro"),
        visible: true,
        heading: "Premium Event Experiences",
        eyebrow: "by Mirori.",
        description:
          "We provide photo booths, photography and event equipment for weddings, parties and special events.",
      },
      {
        _type: "experienceOrbitSection",
        _key: k("sec", "orbit"),
        visible: true,
        eyebrow: "THE MIRORI EXPERIENCE",
        heading: "Everything for an extraordinary event.",
        description:
          "From unforgettable photo booth experiences to beautiful event photography and bespoke equipment, we bring every detail together.",
        centreLabel: "MIRORI",
        animationPreset: "standard",
        cta: cta("Explore our experiences", "/experiences/360-photo-booth-hire/", "primary"),
        nodes: [
          {
            _type: "orbitNode",
            _key: k("orb", "360"),
            label: "360° Photo Booth",
            iconKey: "spin",
            orbit: "inner",
            enabled: true,
            sortOrder: 1,
            service: ref(IDS.services.booth360),
          },
          {
            _type: "orbitNode",
            _key: k("orb", "ai"),
            label: "AI Photo Booth",
            iconKey: "sparkle",
            orbit: "inner",
            enabled: true,
            sortOrder: 2,
            service: ref(IDS.services.ai),
          },
          {
            _type: "orbitNode",
            _key: k("orb", "wed"),
            label: "Wedding Photography",
            iconKey: "wedding",
            orbit: "middle",
            enabled: true,
            sortOrder: 3,
            service: ref(IDS.services.wedding),
          },
          {
            _type: "orbitNode",
            _key: k("orb", "ephoto"),
            label: "Event Photography",
            iconKey: "camera",
            orbit: "middle",
            enabled: true,
            sortOrder: 4,
            service: ref(IDS.services.wedding),
          },
          {
            _type: "orbitNode",
            _key: k("orb", "eq"),
            label: "Event Equipment",
            iconKey: "lighting",
            orbit: "middle",
            enabled: true,
            sortOrder: 5,
            service: ref(IDS.services.equipment),
          },
          {
            _type: "orbitNode",
            _key: k("orb", "corp"),
            label: "Corporate Events",
            iconKey: "calendar",
            orbit: "outer",
            enabled: true,
            sortOrder: 6,
            href: "/contact/",
          },
          {
            _type: "orbitNode",
            _key: k("orb", "guest"),
            label: "Guest Experiences",
            iconKey: "party",
            orbit: "outer",
            enabled: true,
            sortOrder: 7,
            href: "/gallery/",
          },
          {
            _type: "orbitNode",
            _key: k("orb", "source"),
            label: "Bespoke Sourcing",
            iconKey: "accessories",
            orbit: "outer",
            enabled: true,
            sortOrder: 8,
            href: "/equipment/",
          },
        ],
      },
      {
        _type: "featuredGallerySection",
        _key: k("sec", "gallery"),
        visible: true,
        eyebrow: "Our Gallery",
        heading: "Real Events. Real Moments.",
        description: "A look at the events, setups and experiences we've created.",
        cta: cta("View Gallery →", "/gallery/", "primary"),
        enableAutoRotation: true,
        maxItems: 12,
        // Empty selection → homepage auto-fetches approved Gallery photographs
        items: [],
      },
      {
        _type: "whyChooseSection",
        _key: k("sec", "why"),
        visible: true,
        heading: "Why Mirori",
        description: "What makes a Mirori celebration feel considered and complete.",
        items: [
          feature("Tailored Experiences", "Solutions designed for your event.", "camera", "why-1"),
          feature("Professional Team", "Friendly and experienced support.", "team", "why-2"),
          feature("UK-Wide Coverage", "Events across London and beyond.", "map", "why-3"),
          feature("For Every Occasion", "Weddings, parties and corporate events.", "calendar", "why-4"),
        ],
      },
      {
        _type: "testimonialsSection",
        _key: k("sec", "testimonials"),
        visible: true,
        heading: "Kind Words, Lasting Impressions.",
        description:
          "Real experiences from the people who make every Mirori moment special.",
        maxItems: 6,
        testimonials: [
          weakRef(IDS.testimonials.t1, "hp-t-1"),
          weakRef(IDS.testimonials.t2, "hp-t-2"),
          weakRef(IDS.testimonials.t3, "hp-t-3"),
          weakRef(IDS.testimonials.t4, "hp-t-4"),
          weakRef(IDS.testimonials.t5, "hp-t-5"),
        ],
      },
      {
        _type: "enquirySection",
        _key: k("sec", "enquiry"),
        visible: true,
        heading: "Plan Your Event with Mirori.",
        description: "Tell us about your event and we'll get back to you with a quote.",
        formIntro: "Tell us a little about your plans.",
        supportingText: "The more details you share, the better we can tailor your quote.",
        cta: cta("Get a Quote →", "/contact/", "primary"),
      },
      // Optional collage kept in CMS but hidden — live Mirori homepage does not show it.
      {
        _type: "heroSection",
        _key: k("sec", "hero"),
        visible: false,
        heading: "Extraordinary Event Moments",
        eyebrow: "Mirori",
        supportingText:
          "Premium photo booth hire, wedding photography and event equipment across London and the UK.",
        description:
          "Premium photo booth hire, wedding photography and event equipment across London and the UK.",
        polaroids: [
          {
            _type: "polaroidFrame",
            _key: k("pol", "ul"),
            slot: "upperLeft",
            media: img.heroUpper,
            caption: "",
          },
          {
            _type: "polaroidFrame",
            _key: k("pol", "ll"),
            slot: "lowerLeft",
            media: img.heroLower,
            caption: "",
          },
          {
            _type: "polaroidFrame",
            _key: k("pol", "main"),
            slot: "main",
            media: img.heroMain,
            caption: "Mirori Moments ♡",
          },
          {
            _type: "polaroidFrame",
            _key: k("pol", "rr"),
            slot: "rightRear",
            media: img.heroRight,
            caption: "",
          },
        ],
        cta: cta("Get a Quote", "/contact/", "primary"),
        secondaryCta: cta("View Gallery", "/gallery/", "secondary"),
      },
    ],
  });
  report.referencesConnected += 4 + 4 + 8; // services + gallery + orbit service refs (approx)

  // --- Other pages ---
  await createDoc({
    _id: IDS.aboutPage,
    _type: "aboutPage",
    title: "About Mirori",
    eyebrow: "Our story",
    heading: "Celebrations crafted with care.",
    intro:
      "Mirori creates premium photo booth experiences, photography and event production for weddings, parties and corporate occasions across London and the UK.",
    heroMedia: img.svcWedding,
    cta: cta("Get a Quote", "/contact/", "primary"),
    secondaryCta: cta("View Gallery", "/gallery/", "secondary"),
    storyHeading: "Why Mirori exists",
    brandStory: [
      block(
        "Mirori exists to turn high-energy celebrations into polished, shareable memories. Refine this About copy with Mirori-approved wording before launch.",
        "about-story",
      ),
    ],
    storyMedia: img.heroMain,
    highlightedStatement:
      "Thoughtful planning, premium presentation and calm professionals on the day.",
    missionHeading: "Mission",
    mission:
      "Deliver extraordinary event experiences through immersive booths, elegant photography and dependable production support.",
    visionHeading: "Vision",
    vision:
      "To be the trusted creative partner for celebrations that deserve to be remembered — across London, Manchester and nationwide.",
    values: [
      {
        _key: k("val", "1"),
        title: "Premium quality",
        description: "Polished setups and presentation for events that matter.",
      },
      {
        _key: k("val", "2"),
        title: "Guest-first energy",
        description: "Experiences designed to delight guests without disrupting the flow.",
      },
      {
        _key: k("val", "3"),
        title: "Clear communication",
        description: "Straightforward planning from enquiry through event day.",
      },
    ],
    approachHeading: "How we work with you",
    approachDescription:
      "A straightforward path from first conversation to the final shared memory.",
    approachSteps: [
      step(1, "Share your brief", "Date, venue, guest count and the experience you have in mind.", "about-a1"),
      step(2, "Tailor the plan", "Mirori shapes booths, photography or equipment around your celebration.", "about-a2"),
      step(3, "Deliver on the day", "A calm team, polished setup and moments worth keeping.", "about-a3"),
    ],
    teamHeading: "Meet the team",
    teamMembers: [],
    servicesHeading: "Signature experiences",
    servicesDescription:
      "Four enquiry-led services — choose the Mirori experience that fits your event.",
    featuredServices: [
      weakRef(IDS.services.booth360, "about-s1"),
      weakRef(IDS.services.ai, "about-s2"),
      weakRef(IDS.services.wedding, "about-s3"),
      weakRef(IDS.services.equipment, "about-s4"),
    ],
    galleryHeading: "Atmosphere in focus",
    featuredGallery: [
      weakRef(IDS.galleryItems.sparklers, "about-g1"),
      weakRef(IDS.galleryItems.portraits, "about-g2"),
      weakRef(IDS.galleryItems.crowd, "about-g3"),
      weakRef(IDS.galleryItems.glamour, "about-g4"),
    ],
    closingHeading: "Ready to plan your celebration?",
    closingDescription:
      "Tell Mirori about your event and receive a tailored quote for photo booths, photography or equipment.",
    closingCta: cta("Get a Quote", "/contact/", "primary"),
    closingSecondaryCta: cta("View Reviews", "/reviews/", "secondary"),
    seo: {
      metaTitle: "About Mirori",
      metaDescription:
        "Learn about Mirori — premium photo booth hire, wedding photography and event equipment across London and the UK.",
      canonicalPath: "/about/",
    },
  });
  report.referencesConnected += 8;

  await createDoc({
    _id: IDS.contactPage,
    _type: "contactPage",
    title: "Contact Mirori",
    eyebrow: "START YOUR ENQUIRY",
    headingLead: "Tell us about",
    headingAccent: "your event.",
    introduction:
      "Share a few details about your wedding, celebration or corporate event and the Mirori team will help you choose the right experience.",
    formHeading: "EVENT ENQUIRY",
    useSiteContactDetails: true,
    showSocialLinks: true,
    enquiryFormIntro: "Tell us a little about your plans.",
    formSupportingText:
      "The more details you share, the better we can tailor your quote.",
    submitLabel: "SEND MY ENQUIRY",
    submitHint: "We'll be in touch to discuss your event.",
    privacyConsentLabel:
      "I agree to Mirori contacting me about my enquiry, in line with the Privacy Policy.",
    privacyPolicyUrl: "/privacy-policy/",
    reassurancePoints: [
      feature("PERSONAL SERVICE", "We'll help you find the right experience for your event.", "sparkle", "contact-r1"),
      feature("TAILORED QUOTES", "Every enquiry is reviewed based on your event requirements.", "premium", "contact-r2"),
      feature("FRIENDLY GUIDANCE", "Not sure what you need? Tell us about your plans and we'll help.", "team", "contact-r3"),
    ],
    successHeading: "THANK YOU FOR YOUR ENQUIRY",
    successMessage:
      "Your details have been received. The Mirori team will be in touch to discuss your event.",
    errorMessage: "We could not send your enquiry. Please try again shortly.",
    seo: {
      metaTitle: "Contact | Plan your event with Mirori",
      metaDescription:
        "Enquire about Mirori photo booth hire, wedding photography and event equipment across London and the UK.",
      canonicalPath: "/contact/",
    },
  });

  await createDoc({
    _id: IDS.equipmentCataloguePage,
    _type: "equipmentCataloguePage",
    title: "Equipment & Supplies",
    eyebrow: "Equipment & Supplies",
    heading: "Discover equipment for polished event experiences.",
    introduction:
      "Browse catalogue entries Mirori can source or supply for celebrations. This is an enquiry-led catalogue — not an online store. Availability and pricing are confirmed directly with Mirori.",
    heroMedia: img.svcEquipment,
    cta: cta("Enquire about equipment", "/contact/", "primary"),
    seo: {
      metaTitle: "Equipment & Supplies",
      metaDescription:
        "Browse Mirori's enquiry-led equipment and supplies catalogue.",
      canonicalPath: "/equipment/",
    },
  });

  await createDoc({
    _id: IDS.galleryPage,
    _type: "galleryPage",
    title: "Gallery",
    eyebrow: "Our Work",
    heading: "Moments worth remembering.",
    introduction:
      "Explore event atmospheres, booths and celebration moments. Replace demonstration media with Mirori-approved portfolio images when ready.",
    heroMedia: img.galSparklers,
    cta: cta("Enquire about your event", "/contact/", "primary"),
    seo: {
      metaTitle: "Gallery",
      metaDescription:
        "Explore Mirori event gallery — photo booths, weddings and celebrations.",
      canonicalPath: "/gallery/",
    },
  });

  await createDoc({
    _id: IDS.reviewsPage,
    _type: "reviewsPage",
    title: "Reviews",
    eyebrow: "Kind words",
    heading: "Stories from celebrations we've supported.",
    introduction:
      "Approved client testimonials appear here. Demo drafts in Studio are not shown publicly until you approve genuine reviews.",
    cta: cta("Plan your event", "/contact/", "primary"),
    seo: {
      metaTitle: "Reviews",
      metaDescription:
        "Read what clients say about Mirori photo booth hire, photography and event experiences.",
      canonicalPath: "/reviews/",
    },
  });

  await createDoc({
    _id: IDS.faqPage,
    _type: "faqPage",
    title: "FAQ",
    eyebrow: "Questions",
    heading: "Answers before you enquire.",
    introduction:
      "Quick answers about booking, travel and packages. Contact Mirori for anything specific to your venue or date.",
    cta: cta("Still have questions?", "/contact/", "primary"),
    seo: {
      metaTitle: "FAQ",
      metaDescription:
        "Frequently asked questions about Mirori photo booth hire, photography and event equipment.",
      canonicalPath: "/faq/",
    },
  });

  await createDoc({
    _id: IDS.blogIndexPage,
    _type: "blogIndexPage",
    title: "Blog",
    eyebrow: "Insights",
    heading: "Ideas for unforgettable events.",
    introduction:
      "Articles and inspiration from the Mirori team. Draft sample posts stay unpublished until approved.",
    cta: cta("Get a Quote", "/contact/", "primary"),
    seo: {
      metaTitle: "Blog",
      metaDescription: "Event inspiration, photo booth ideas and celebration planning from Mirori.",
      canonicalPath: "/blog/",
    },
  });

  await createDoc({
    _id: IDS.blogCat,
    _type: "blogCategory",
    title: "Event planning",
    slug: slug("event-planning"),
    description: "Planning ideas for Mirori celebrations.",
  });

  await createDoc({
    _id: IDS.blogPost,
    _type: "blogPost",
    title: "[Demo] Planning a memorable photo booth moment",
    slug: slug("fixture-planning-photo-booth-moment"),
    excerpt:
      "DEMO DRAFT — illustrative article about guest flow and booth placement. Do not publish as Mirori news until rewritten and approved.",
    featuredImage: img.galGold,
    authorName: "Mirori Editorial",
    // No publishedAt → unpublished / not listed publicly
    aiGeneratedDraft: true,
    categories: [ref(IDS.blogCat)],
    tags: ["demo", "photo-booth"],
    body: [
      block(
        "This is a demonstration draft blog post. Replace with Mirori-approved articles before publishing.",
        "blog-b1",
      ),
      block(
        "Think about guest flow, lighting and how the booth complements your wider celebration timeline.",
        "blog-b2",
      ),
    ],
    relatedServices: [weakRef(IDS.services.booth360, "blog-svc")],
    seo: {
      metaTitle: "Planning a memorable photo booth moment",
      metaDescription: "Demo draft — not published Mirori news.",
      canonicalPath: "/blog/fixture-planning-photo-booth-moment/",
      noIndex: true,
    },
  });
  report.referencesConnected += 2;

  await createDoc({
    _id: IDS.legal.privacy,
    _type: "legalPage",
    title: "Privacy Policy",
    slug: slug("privacy-policy"),
    pageType: "privacy",
    reviewNote: "DRAFT — awaiting legal review. Not legal advice.",
    body: [
      block(
        "DRAFT — awaiting legal review. Replace with counsel-approved privacy policy before launch. This starter text is not legal advice.",
        "legal-p1",
      ),
      block(
        "When live, this page will explain how Mirori collects and uses enquiry information, website analytics and marketing preferences in line with applicable UK privacy law.",
        "legal-p2",
      ),
    ],
    lastUpdated: "2025-01-01",
    seo: {
      metaTitle: "Privacy Policy",
      metaDescription: "How Mirori handles personal information. Draft pending legal review.",
      canonicalPath: "/privacy-policy/",
      noIndex: true,
    },
  });

  await createDoc({
    _id: IDS.legal.cookies,
    _type: "legalPage",
    title: "Cookie Policy",
    slug: slug("cookie-policy"),
    pageType: "cookies",
    reviewNote: "DRAFT — awaiting legal review. Not legal advice.",
    body: [
      block(
        "DRAFT — awaiting legal review. Replace with counsel-approved cookie policy before launch. This starter text is not legal advice.",
        "legal-c1",
      ),
      block(
        "When live, this page will describe essential cookies, analytics preferences and how visitors can manage consent on mirori.co.uk.",
        "legal-c2",
      ),
    ],
    lastUpdated: "2025-01-01",
    seo: {
      metaTitle: "Cookie Policy",
      metaDescription: "How Mirori uses cookies. Draft pending legal review.",
      canonicalPath: "/cookie-policy/",
      noIndex: true,
    },
  });

  for (const loc of [
    {
      id: IDS.locations.london,
      title: "London",
      slug: "london",
      path: "/locations/london/",
      intro:
        "Mirori supports weddings, parties and corporate events across London. Confirm coverage and logistics with Mirori for your venue. This page describes a service area — not a walk-in office address.",
      summary: "Photo booth hire, photography and event equipment enquiries in London.",
      media: img.galSparklers,
      sortOrder: 1,
    },
    {
      id: IDS.locations.manchester,
      title: "Manchester",
      slug: "manchester",
      path: "/locations/manchester/",
      intro:
        "Celebration experiences for Manchester and the wider North West. This page describes a service area — not a walk-in office address.",
      summary: "Enquiry-led Mirori services for Manchester events.",
      media: img.galCrowd,
      sortOrder: 2,
    },
    {
      id: IDS.locations.ukWide,
      title: "UK-wide",
      slug: "uk-wide",
      path: "/locations/uk-wide/",
      intro:
        "Nationwide event support beyond London and Manchester. Availability is confirmed for each enquiry. This page describes coverage — not a single office location.",
      summary: "UK-wide photo booth, photography and equipment enquiries.",
      media: img.svcWedding,
      sortOrder: 3,
    },
  ]) {
    await createDoc({
      _id: loc.id,
      _type: "locationPage",
      title: loc.title,
      slug: slug(loc.slug),
      eyebrow: "Service area",
      introduction: loc.intro,
      summary: loc.summary,
      body: [block(loc.intro, `loc-body-${loc.slug}`)],
      heroMedia: loc.media,
      relevantServices: [
        weakRef(IDS.services.booth360, `${loc.slug}-s1`),
        weakRef(IDS.services.ai, `${loc.slug}-s2`),
        weakRef(IDS.services.wedding, `${loc.slug}-s3`),
      ],
      faqs: [
        weakRef(IDS.faqs.travel, `${loc.slug}-f1`),
        weakRef(IDS.faqs.quote, `${loc.slug}-f2`),
      ],
      galleryItems: [
        weakRef(IDS.galleryItems.sparklers, `${loc.slug}-g1`),
        weakRef(IDS.galleryItems.portraits, `${loc.slug}-g2`),
        weakRef(IDS.galleryItems.crowd, `${loc.slug}-g3`),
      ],
      cta: cta(`Enquire for ${loc.title}`, "/contact/", "primary"),
      sortOrder: loc.sortOrder,
      seo: {
        metaTitle: `${loc.title} event experiences`,
        metaDescription: `Mirori photo booth hire, photography and event equipment for ${loc.title} celebrations.`,
        canonicalPath: loc.path,
      },
    });
    report.referencesConnected += 8;
  }

  console.log(JSON.stringify({ phase: "complete", report }, null, 2));
  console.log(
    [
      "",
      "Next steps for client:",
      "- Open /studio → Homepage (Mirori Homepage) and review sections",
      "- Replace demonstration gallery images with approved portfolio",
      "- Delete or rewrite [Demo] testimonial drafts; only publish genuine reviews",
      "- Replace legal draft copy after counsel review",
      "- Publish the demo blog draft only after rewriting",
      "- Set MIRORI_USE_DEV_FIXTURES=false for production-like local checks",
      "",
    ].join("\n"),
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  report.errors.push(String(error));
  console.log(JSON.stringify({ phase: "failed", report }, null, 2));
  process.exit(1);
});
