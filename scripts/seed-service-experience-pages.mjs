/**
 * One-time, idempotent Sanity content migration that moves the AI Photo Booth, Wedding & Event
 * Photography and Event Equipment & Supplies services onto the experience page layout.
 *
 *   node scripts/seed-service-experience-pages.mjs --dry-run            # print the plan, no writes
 *   node scripts/seed-service-experience-pages.mjs --draft              # write Studio drafts for review
 *   node scripts/seed-service-experience-pages.mjs                      # apply to the published documents
 *   node scripts/seed-service-experience-pages.mjs --only=ai-photo-booth-hire
 *
 * A service is only migrated while its `pageLayout` is not yet "experience"; once migrated, re-runs
 * skip it so later Studio edits are never overwritten. The 360° service is never touched. Service
 * names, homepage panel copy and canonical paths are kept. No assets are uploaded: heroes reuse each
 * service's existing HD homepage photograph, the introduction reuses its previous hero image, and
 * galleries reference existing approved gallery items only.
 *
 * Replaced fields are saved to .sanity-backups/ (git-ignored) before writing; Sanity document
 * history also keeps every revision. Reads SANITY_API_WRITE_TOKEN from .env.local (never printed).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "next-sanity";

const DRY_RUN = process.argv.includes("--dry-run");
const AS_DRAFT = process.argv.includes("--draft");
const ONLY = process.argv.find((arg) => arg.startsWith("--only="))?.slice("--only=".length) ?? null;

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
const dataset = env.NEXT_PUBLIC_SANITY_DATASET || "production";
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
  dataset,
  apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-01-01",
  useCdn: false,
  token: token || env.SANITY_API_READ_TOKEN,
  perspective: "raw",
});

const key = (value) => value.replace(/[^a-z0-9]/gi, "").slice(0, 12).toLowerCase();

const feature = (title, description, iconKey) => ({
  _type: "featureItem",
  _key: key(title),
  title,
  description,
  iconKey,
});

const step = (stepNumber, title, description, iconKey) => ({
  _type: "stepItem",
  _key: `step${stepNumber}`,
  stepNumber,
  title,
  description,
  iconKey,
});

const cta = (label, href, style = "primary") => ({ _type: "cta", label, href, style });

const paragraphs = (...texts) =>
  texts.map((text, index) => ({
    _type: "block",
    _key: `p${index + 1}`,
    style: "normal",
    markDefs: [],
    children: [{ _type: "span", _key: `p${index + 1}s`, text, marks: [] }],
  }));

const galleryRefs = (ids) =>
  ids.map((id) => ({ _type: "reference", _key: key(id.replace("gallery-item-", "")), _ref: id }));

const serviceRefs = (ids) =>
  ids.map((id) => ({ _type: "reference", _key: key(id.replace("service-", "")), _ref: id }));

const enquiry = (slug) => `/contact/?service=${slug}`;

/** Brief-approved copy per service. Keeps to capabilities already stated in the CMS. */
const SERVICES = [
  {
    id: "service-ai-photo-booth-hire",
    slug: "ai-photo-booth-hire",
    galleryIds: [
      "gallery-item-interactive-photo-booth-experience",
      "gallery-item-party-portraits",
      "gallery-item-booth-setup-detail",
    ],
    copy: {
      breadcrumbLabel: "AI Photo Booth Hire",
      eyebrow: "AI PHOTO EXPERIENCES",
      heroHeading: "A Little Imagination. A Lot of Magic.",
      heroHeadingAccent: "Magic",
      heroDescription:
        "Give your guests a photo moment with a creative twist. Mirori’s AI photo booth turns their portraits into imaginative AI-generated creations — an interactive experience that gets everyone talking.",
      cta: cta("Enquire Now", enquiry("ai-photo-booth-hire")),
      secondaryCta: cta("Explore the Experience", "#experience", "text"),
      benefitsHeading: "Why guests love the AI photo booth",
      benefits: [
        feature("Creative AI photos", "Guest portraits, imaginatively reimagined.", "magic"),
        feature("Interactive entertainment", "A playful reason to gather and create together.", "team"),
        feature("Memorable keepsakes", "Personalised creations guests will want to keep.", "gift"),
        feature("Made for every occasion", "Weddings, parties and corporate events.", "calendar"),
      ],
      introHeading: "Where creativity meets celebration.",
      introHeadingAccent: "creativity",
      introSubheading: "An interactive photo moment with a creative twist.",
      description: paragraphs(
        "Mirori’s AI photo booth gives guests more than a standard snapshot. Each portrait becomes the starting point for a creative, AI-generated image — a playful moment that draws people to the booth and keeps the conversation going long after the photo is taken.",
        "The sleek booth sits comfortably within contemporary venues and polished event styling, whether you’re planning a wedding reception, a milestone party or a corporate gathering. The available styles and options are confirmed with Mirori for each booking, so the experience is tailored to your event.",
      ),
      features: [
        feature("Creative guest portraits", "Guest photos reimagined as imaginative, AI-generated creations.", "magic"),
        feature(
          "Modern, event-ready presentation",
          "A sleek booth that complements contemporary venues and polished event styling.",
          "booth",
        ),
        feature(
          "Tailored to your occasion",
          "Experience options are confirmed with Mirori to suit your celebration.",
          "hosted",
        ),
      ],
      howItWorksHeading: "How it works",
      howItWorks: [
        step(
          1,
          "Choose Your Experience",
          "Tell us about your event and we’ll talk through the AI photo experience options that suit it.",
          "hosted",
        ),
        step(
          2,
          "Step Into the Spotlight",
          "Guests step up to the booth and pose for their photo — solo, as a couple or with friends.",
          "camera",
        ),
        step(
          3,
          "Discover Your AI Creation",
          "Their photo is transformed into a creative, AI-generated image for everyone to enjoy.",
          "magic",
        ),
        step(
          4,
          "Share the Moment",
          "Guests gather round to see each new creation — a talking point that keeps the celebration going.",
          "team",
        ),
      ],
      galleryHeading: "Moments made magical.",
      galleryDescription: "A glimpse of the AI photo booth experience in action.",
      galleryCta: cta("View Gallery", "/gallery/", "secondary"),
      relatedHeading: "Explore more experiences",
      relatedServices: serviceRefs([
        "service-360-photo-booth-hire",
        "service-wedding-event-photography",
        "service-event-equipment-supplies",
      ]),
      enquiryHeading: "Ready to add a little magic to your event?",
      enquiryDescription:
        "Tell us about your celebration and we’ll help you shape an AI photo experience your guests will love.",
      enquiryCta: cta("Enquire Now", enquiry("ai-photo-booth-hire")),
      seo: {
        metaTitle: "AI Photo Booth Hire UK | Creative Event Photo Experiences",
        metaDescription:
          "Discover AI photo booth hire from Mirori. Add a creative, interactive photo experience to weddings, parties and events across the UK.",
      },
    },
  },
  {
    id: "service-wedding-event-photography",
    slug: "wedding-event-photography",
    galleryIds: [
      "gallery-item-wedding-couple-in-the-garden",
      "gallery-item-sparkler-send-off",
      "gallery-item-crowd-energy",
    ],
    copy: {
      breadcrumbLabel: "Wedding & Event Photography",
      eyebrow: "WEDDING & EVENT PHOTOGRAPHY",
      heroHeading: "Every Moment Deserves to Be Remembered.",
      heroHeadingAccent: "Remembered",
      heroDescription:
        "From the first look to the last dance, Mirori captures the genuine emotion, quiet details and joyful celebrations that make your day your own — in photography and, if you wish, film.",
      cta: cta("Enquire About Your Event", enquiry("wedding-event-photography")),
      secondaryCta: cta("Explore Our Photography", "#experience", "text"),
      benefitsHeading: "Why couples and hosts choose Mirori photography",
      benefits: [
        feature("Meaningful moments captured", "Genuine emotion and candid interactions.", "heart"),
        feature("Wedding & event coverage", "Weddings, private celebrations and corporate events.", "calendar"),
        feature("Polished presentation", "Imagery that sits beautifully with your event’s style.", "image"),
        feature("Memories to revisit", "Photography, with optional film, to look back on.", "video"),
      ],
      introHeading: "Your story, beautifully told.",
      introHeadingAccent: "beautifully told",
      introSubheading: "Photography and film shaped around your celebration.",
      description: paragraphs(
        "The moments that matter most are rarely the ones you plan. Alongside the ceremony, the speeches and the first dance, Mirori looks for the stolen glances, the laughter between friends and the small details that make your day unmistakably yours.",
        "We photograph weddings, private celebrations, parties and corporate events with a calm, observational approach that keeps the occasion feeling natural. Video can be added as part of a tailored proposal, and the style and deliverables for your coverage are confirmed with Mirori before your event.",
      ),
      howItWorksHeading: "How it works",
      howItWorks: [
        step(
          1,
          "Tell Us About Your Event",
          "Share your date, venue and the moments that matter most to you.",
          "chat",
        ),
        step(
          2,
          "Discuss Your Photography Needs",
          "Talk through the style of coverage you’d like, including whether film is part of the plan.",
          "camera",
        ),
        step(
          3,
          "Plan Your Coverage",
          "Together we shape an approach around your timeline and the moments you want remembered.",
          "calendar",
        ),
        step(
          4,
          "Capture the Moments",
          "On the day, your celebration is photographed with care, so you can relax and be present.",
          "heart",
        ),
      ],
      galleryHeading: "Moments worth keeping.",
      galleryDescription: "A selection of wedding and celebration photography.",
      galleryCta: cta("View Gallery", "/gallery/", "secondary"),
      relatedHeading: "Explore more experiences",
      relatedServices: serviceRefs([
        "service-ai-photo-booth-hire",
        "service-360-photo-booth-hire",
        "service-event-equipment-supplies",
      ]),
      enquiryHeading: "Let’s capture your celebration.",
      enquiryDescription:
        "Tell us about your wedding or event and we’ll talk through photography and film coverage tailored to your day.",
      enquiryCta: cta("Enquire About Your Event", enquiry("wedding-event-photography")),
      seo: {
        metaTitle: "Wedding & Event Photography UK",
        metaDescription:
          "Capture the moments that matter with Mirori's wedding and event photography and video services. Enquire about coverage for your special occasion.",
      },
    },
  },
  {
    id: "service-event-equipment-supplies",
    slug: "event-equipment-supplies",
    galleryIds: ["gallery-item-floral-event-backdrop-setup", "gallery-item-celebration-lighting"],
    copy: {
      breadcrumbLabel: "Event Equipment & Supplies",
      eyebrow: "EVENT EQUIPMENT & SUPPLIES",
      heroHeading: "Everything You Need to Bring Your Event to Life.",
      heroHeadingAccent: "to Life",
      heroDescription:
        "From event lighting and backdrop support to guest accessories and print supplies, Mirori’s equipment catalogue helps complete your setup — all on a simple, enquiry-led basis.",
      cta: cta("Enquire About Equipment", enquiry("event-equipment-supplies")),
      secondaryCta: cta("Explore the Equipment", "#equipment", "text"),
      benefitsHeading: "Why hire equipment through Mirori",
      benefits: [
        feature("Event-focused selection", "Lighting, accessories and supplies chosen for events.", "lighting"),
        feature("Equipment & supplies", "Practical hire items and consumables in one place.", "supplies"),
        feature("Different event setups", "Weddings, corporate events and private parties.", "calendar"),
        feature("One coordinated enquiry", "Ask alongside booths or photography in a single request.", "chat"),
      ],
      introHeading: "The finishing touches for every setup.",
      introHeadingAccent: "finishing touches",
      introSubheading: "Lighting, accessories and supplies, coordinated through Mirori.",
      description: paragraphs(
        "A great event is built on the details. Mirori’s equipment and supplies catalogue brings together event lighting, backdrop support, guest accessories and print consumables that help a celebration look and feel complete.",
        "You can ask about equipment on its own or alongside a Mirori photo booth or photography booking, all in one enquiry. The catalogue is enquiry-led rather than an online store: Mirori advises on suitability, quantities and timing, and confirms pricing and availability with you directly.",
      ),
      equipmentHeading: "Explore the catalogue.",
      equipmentDescription:
        "A selection from Mirori’s equipment catalogue. View an item for details, or browse the full range.",
      equipmentCta: cta("Browse all equipment", "/equipment/", "secondary"),
      howItWorksHeading: "How it works",
      howItWorks: [
        step(
          1,
          "Explore the Equipment",
          "Browse the catalogue to see the lighting, accessories and supplies on offer.",
          "search",
        ),
        step(
          2,
          "Tell Us About Your Event",
          "Share your date, venue and the kind of setup you have in mind.",
          "calendar",
        ),
        step(
          3,
          "Discuss Your Requirements",
          "Mirori advises on suitability, quantities and timing for your event.",
          "chat",
        ),
        step(
          4,
          "Make Your Enquiry",
          "Send your enquiry and Mirori will come back to you about availability and pricing.",
          "mail",
        ),
      ],
      galleryHeading: "Setups that set the scene.",
      galleryDescription: "Event lighting and backdrop setups from the Mirori gallery.",
      galleryCta: cta("View Gallery", "/gallery/", "secondary"),
      relatedHeading: "Explore more experiences",
      relatedServices: serviceRefs([
        "service-360-photo-booth-hire",
        "service-ai-photo-booth-hire",
        "service-wedding-event-photography",
      ]),
      enquiryHeading: "Tell us what your event needs.",
      enquiryDescription:
        "Share your equipment and supply requirements and Mirori will help you plan the right setup for your event.",
      enquiryCta: cta("Enquire About Equipment", enquiry("event-equipment-supplies")),
      seo: {
        metaTitle: "Event Equipment & Supplies UK",
        metaDescription:
          "Explore event equipment and supplies from Mirori. Discover options for your event setup and enquire about your requirements.",
      },
    },
  },
];

function buildPatch(config, doc) {
  const { seo, ...copy } = config.copy;
  const patch = {
    pageLayout: "experience",
    ...copy,
    gallery: galleryRefs(config.galleryIds),
    // Merge into the existing SEO object so the canonical path and any other settings stay.
    seo: { _type: "seo", ...(doc.seo ?? {}), ...seo },
  };
  // Hero: the HD photograph already used on this service's homepage panel (same asset, hotspot, alt).
  if (doc.homepagePanelImage?.sanityImage?.asset?._ref) {
    patch.heroMedia = doc.homepagePanelImage;
  }
  // Introduction: the previous (landscape) hero photograph, keeping its alt text.
  if (doc.heroMedia?.sanityImage?.asset?._ref && !doc.introMedia) {
    patch.introMedia = doc.heroMedia;
  }
  return patch;
}

async function migrate(config) {
  const [doc, draft, galleryItems] = await Promise.all([
    client.getDocument(config.id),
    client.getDocument(`drafts.${config.id}`),
    client.fetch(`*[_id in $ids]{_id, approvalStatus}`, { ids: config.galleryIds }),
  ]);

  if (!doc) throw new Error(`${config.id} not found.`);
  if (draft) {
    throw new Error(
      `An unpublished Studio draft exists for ${config.id}. Publish or discard it first so this migration does not conflict with it.`,
    );
  }
  const unapproved = config.galleryIds.filter(
    (id) => !galleryItems.some((item) => item._id === id && item.approvalStatus === "approved"),
  );
  if (unapproved.length) throw new Error(`Gallery items missing or not approved: ${unapproved.join(", ")}`);

  if (doc.pageLayout === "experience") {
    console.log(`${config.id}: already an experience page — skipped (Studio edits are preserved).`);
    return;
  }

  const set = buildPatch(config, doc);
  const backupDir = resolve(process.cwd(), ".sanity-backups");
  const backupName = `${config.id}-${doc._rev}.json`;
  const previous = Object.fromEntries(Object.keys(set).map((field) => [field, doc[field] ?? null]));
  if (!DRY_RUN) {
    mkdirSync(backupDir, { recursive: true });
    writeFileSync(
      resolve(backupDir, backupName),
      `${JSON.stringify({ _id: doc._id, _rev: doc._rev, previous }, null, 2)}\n`,
    );
  }
  console.log(`${config.id}: ${DRY_RUN ? "would back up" : "backed up"} -> .sanity-backups/${backupName}`);
  console.log(`${config.id}: set ${Object.keys(set).join(", ")}`);

  if (DRY_RUN) return;

  if (AS_DRAFT) {
    const draftDoc = { ...doc, ...set, _id: `drafts.${config.id}` };
    for (const systemField of ["_rev", "_updatedAt", "_createdAt"]) delete draftDoc[systemField];
    const created = await client.create(draftDoc);
    console.log(`${config.id}: created review draft ${created._id}.`);
    return;
  }

  const result = await client
    .patch(config.id)
    .ifRevisionId(doc._rev)
    .set(set)
    .commit({ autoGenerateArrayKeys: false });
  console.log(`${config.id}: patched (rev ${result._rev}).`);
}

async function main() {
  console.log(`${DRY_RUN ? "[dry-run] " : ""}dataset=${dataset}`);
  const targets = ONLY ? SERVICES.filter((config) => config.slug === ONLY) : SERVICES;
  if (ONLY && targets.length === 0) throw new Error(`Unknown --only slug: ${ONLY}`);
  for (const config of targets) await migrate(config);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
