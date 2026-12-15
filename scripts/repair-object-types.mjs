/**
 * Adds missing Sanity object `_type` fields on migrated documents
 * so GROQ projections like `_type == "featureItem"` resolve correctly.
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
  token: env.SANITY_API_WRITE_TOKEN,
});

function withType(value, typeName) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return value;
  if (value._type) return value;
  return { ...value, _type: typeName };
}

function mapArray(arr, typeName) {
  if (!Array.isArray(arr)) return arr;
  return arr.map((item) => withType(item, typeName));
}

function fixMedia(media) {
  if (!media || typeof media !== "object") return media;
  const next = withType(media, "mediaRef");
  if (next.sanityImage && typeof next.sanityImage === "object") {
    next.sanityImage = withType(next.sanityImage, "image");
  }
  if (next.r2 && typeof next.r2 === "object") {
    next.r2 = withType(next.r2, "r2Media");
  }
  return next;
}

function fixCta(cta) {
  return withType(cta, "cta");
}

function fixSeo(seo) {
  return withType(seo, "seo");
}

function fixFeatures(arr) {
  return mapArray(arr, "featureItem");
}

function fixSteps(arr) {
  return mapArray(arr, "stepItem");
}

function fixHomepage(doc) {
  const sections = (doc.sections || []).map((section) => {
    let next = { ...section };
    if (next.cta) next.cta = fixCta(next.cta);
    if (next.secondaryCta) next.secondaryCta = fixCta(next.secondaryCta);
    if (next.media) next.media = fixMedia(next.media);
    if (next.items) next.items = fixFeatures(next.items);
    if (next.trustItems) next.trustItems = fixFeatures(next.trustItems);
    if (next.steps) next.steps = fixSteps(next.steps);
    if (next.polaroids) {
      next.polaroids = (next.polaroids || []).map((frame) => {
        const f = withType(frame, "polaroidFrame");
        if (f.media) f.media = fixMedia(f.media);
        return f;
      });
    }
    if (next.nodes) {
      next.nodes = (next.nodes || []).map((node) => withType(node, "orbitNode"));
    }
    return next;
  });
  return {
    ...doc,
    seo: fixSeo(doc.seo),
    sections,
  };
}

function fixService(doc) {
  return {
    ...doc,
    pricing: doc.pricing ? withType(doc.pricing, "pricingInfo") : doc.pricing,
    heroMedia: fixMedia(doc.heroMedia),
    features: fixFeatures(doc.features),
    benefits: fixFeatures(doc.benefits),
    howItWorks: fixSteps(doc.howItWorks),
    eventTypes: fixFeatures(doc.eventTypes),
    cta: fixCta(doc.cta),
    secondaryCta: fixCta(doc.secondaryCta),
    seo: fixSeo(doc.seo),
  };
}

function fixEquipment(doc) {
  return {
    ...doc,
    pricing: doc.pricing ? withType(doc.pricing, "pricingInfo") : doc.pricing,
    mainImage: fixMedia(doc.mainImage),
    additionalImages: Array.isArray(doc.additionalImages)
      ? doc.additionalImages.map(fixMedia)
      : doc.additionalImages,
    features: fixFeatures(doc.features),
    eventSuitability: fixFeatures(doc.eventSuitability),
    specifications: mapArray(doc.specifications, "specificationItem"),
    seo: fixSeo(doc.seo),
  };
}

function fixGalleryItem(doc) {
  return {
    ...doc,
    media: fixMedia(doc.media),
    posterImage: fixMedia(doc.posterImage),
    seo: fixSeo(doc.seo),
  };
}

function fixAbout(doc) {
  return {
    ...doc,
    heroMedia: fixMedia(doc.heroMedia),
    storyMedia: fixMedia(doc.storyMedia),
    secondaryMedia: fixMedia(doc.secondaryMedia),
    cta: fixCta(doc.cta),
    secondaryCta: fixCta(doc.secondaryCta),
    closingCta: fixCta(doc.closingCta),
    closingSecondaryCta: fixCta(doc.closingSecondaryCta),
    approachSteps: fixSteps(doc.approachSteps),
    reassurancePoints: fixFeatures(doc.reassurancePoints),
    seo: fixSeo(doc.seo),
  };
}

function fixGenericPage(doc) {
  return {
    ...doc,
    heroMedia: fixMedia(doc.heroMedia),
    cta: fixCta(doc.cta),
    seo: fixSeo(doc.seo),
  };
}

function fixContact(doc) {
  return {
    ...doc,
    heroMedia: fixMedia(doc.heroMedia),
    cta: fixCta(doc.cta),
    reassurancePoints: fixFeatures(doc.reassurancePoints),
    seo: fixSeo(doc.seo),
  };
}

function fixLocation(doc) {
  return {
    ...doc,
    heroMedia: fixMedia(doc.heroMedia),
    images: Array.isArray(doc.images) ? doc.images.map(fixMedia) : doc.images,
    cta: fixCta(doc.cta),
    seo: fixSeo(doc.seo),
  };
}

function fixSiteSettings(doc) {
  return {
    ...doc,
    globalCta: fixCta(doc.globalCta),
    defaultSeo: fixSeo(doc.defaultSeo),
    cookieConsent: doc.cookieConsent
      ? withType(doc.cookieConsent, "cookieConsent")
      : doc.cookieConsent,
  };
}

function fixNavigation(doc) {
  return {
    ...doc,
    cta: fixCta(doc.cta),
    primaryItems: mapArray(doc.primaryItems, "navItem"),
  };
}

function fixFooter(doc) {
  return {
    ...doc,
    navigationGroups: mapArray(doc.navigationGroups, "footerNavGroup"),
  };
}

const TARGETS = [
  { id: "homepage", fix: fixHomepage },
  { id: "siteSettings", fix: fixSiteSettings },
  { id: "navigation", fix: fixNavigation },
  { id: "footer", fix: fixFooter },
  { id: "aboutPage", fix: fixAbout },
  { id: "contactPage", fix: fixContact },
  { id: "equipmentCataloguePage", fix: fixGenericPage },
  { id: "galleryPage", fix: fixGenericPage },
  { id: "reviewsPage", fix: fixGenericPage },
  { id: "faqPage", fix: fixGenericPage },
  { id: "blogIndexPage", fix: fixGenericPage },
  { id: "service-360-photo-booth-hire", fix: fixService },
  { id: "service-ai-photo-booth-hire", fix: fixService },
  { id: "service-wedding-event-photography", fix: fixService },
  { id: "service-event-equipment-supplies", fix: fixService },
  { id: "equipment-item-event-lighting-kit", fix: fixEquipment },
  { id: "equipment-item-guest-accessory-pack", fix: fixEquipment },
  { id: "equipment-item-print-consumables-set", fix: fixEquipment },
  { id: "equipment-item-backdrop-support-kit", fix: fixEquipment },
  { id: "gallery-item-sparkler-send-off", fix: fixGalleryItem },
  { id: "gallery-item-party-portraits", fix: fixGalleryItem },
  { id: "gallery-item-crowd-energy", fix: fixGalleryItem },
  { id: "gallery-item-360-glamour", fix: fixGalleryItem },
  { id: "gallery-item-booth-setup-detail", fix: fixGalleryItem },
  { id: "gallery-item-celebration-lighting", fix: fixGalleryItem },
  { id: "location-london", fix: fixLocation },
  { id: "location-manchester", fix: fixLocation },
  { id: "location-uk-wide", fix: fixLocation },
  { id: "legal-privacy-policy", fix: (d) => ({ ...d, seo: fixSeo(d.seo) }) },
  { id: "legal-cookie-policy", fix: (d) => ({ ...d, seo: fixSeo(d.seo) }) },
];

const repaired = [];
for (const target of TARGETS) {
  const doc = await client.getDocument(target.id);
  if (!doc) continue;
  const next = target.fix(doc);
  await client.createOrReplace(next);
  repaired.push(target.id);
}

// Verify why-choose items now project
const verify = await client.fetch(`*[_id=="homepage"][0]{
  "whyTitles": (sections[_type=="whyChooseSection"])[0].items[_type=="featureItem"].title
}`);

console.log(
  JSON.stringify(
    {
      repairedCount: repaired.length,
      repaired,
      whyTitles: verify?.whyTitles || [],
    },
    null,
    2,
  ),
);
