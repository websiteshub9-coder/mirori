/**
 * Single source of truth for the four supplied service photographs.
 *
 * Used by `scripts/seed-service-photography.mjs` (Sanity upload + documents)
 * and by unit tests. Contains NO URLs and NO secrets. Sanity documents only
 * ever store asset references — never these local file paths.
 *
 * Image content (verified visually):
 * - 360   → three guests dancing on a circular black 360° platform with confetti
 * - ai    → guests pointing at a white interactive photo booth with a print strip
 * - wedding → bride and groom walking hand in hand along a garden path
 * - backdrop → couple in front of a floral wall with two lighting stands
 *
 * `hotspot` is the Studio focal point (0–1). The homepage panels use it as the
 * CSS object-position so faces stay visible when the panel is cropped
 * (landscape on phones, near-portrait on desktop). Editors can change it in
 * Studio with the image hotspot tool.
 */

export const PHOTOGRAPHY_DIR = "scripts/media-seed/photography";
/** Untouched 768×1024 files exactly as supplied. */
export const ORIGINALS_DIR = "scripts/media-seed/photography/original";

/** Reuse existing published category docs (not the stray `drafts.` copy). */
export const CATEGORY_IDS = {
  photoBooths: "gallery-category-photo-booths",
  weddings: "gallery-category-weddings",
};

export const LICENCE_NOTE =
  "Supplied for use on the Mirori website. Illustrative event imagery — not presented as a specific client event.";

export const servicePhotography = [
  {
    key: "360-photo-booth",
    file: "mirori-360-photo-booth-hq.jpg",
    legacyFile: "mirori-360-photo-booth.jpg",
    supersededFiles: ["mirori-360-photo-booth-hd.jpg"],
    serviceId: "service-360-photo-booth-hire",
    serviceSlug: "360-photo-booth-hire",
    galleryId: "gallery-item-360-photo-booth-experience",
    slug: "360-photo-booth-experience",
    title: "360° Photo Booth Experience",
    categoryId: CATEGORY_IDS.photoBooths,
    alt: "Guests celebrating together on a circular 360-degree photo booth platform at an event.",
    caption: "Guests celebrating on a circular 360° photo booth platform.",
    description:
      "Guests on a 360° photo booth platform with confetti in an elegant event venue.",
    eventType: "party",
    sortOrder: 7,
    hotspot: { x: 0.5, y: 0.32, width: 0.9, height: 0.6 },
  },
  {
    key: "ai-photo-booth",
    file: "mirori-ai-photo-booth-hq.jpg",
    legacyFile: "mirori-ai-photo-booth.jpg",
    supersededFiles: ["mirori-ai-photo-booth-hd.jpg"],
    serviceId: "service-ai-photo-booth-hire",
    serviceSlug: "ai-photo-booth-hire",
    galleryId: "gallery-item-interactive-photo-booth-experience",
    slug: "interactive-photo-booth-experience",
    title: "Interactive Photo Booth Experience",
    categoryId: CATEGORY_IDS.photoBooths,
    alt: "Event guests enjoying an interactive photo booth experience.",
    caption: "Guests enjoying an interactive photo booth at an event.",
    description:
      "Guests laughing beside a white interactive photo booth with a printed photo strip.",
    eventType: "party",
    sortOrder: 8,
    hotspot: { x: 0.55, y: 0.36, width: 0.9, height: 0.6 },
  },
  {
    key: "wedding-photography",
    file: "mirori-wedding-photography-hq.jpg",
    legacyFile: "mirori-wedding-photography.jpg",
    supersededFiles: ["mirori-wedding-photography-hd.jpg"],
    serviceId: "service-wedding-event-photography",
    serviceSlug: "wedding-event-photography",
    galleryId: "gallery-item-wedding-couple-in-the-garden",
    slug: "wedding-couple-in-the-garden",
    title: "Wedding Couple in the Garden",
    categoryId: CATEGORY_IDS.weddings,
    alt: "Bride and groom walking hand in hand along a garden pathway at golden hour.",
    caption: "A wedding couple walking through a garden at golden hour.",
    description: "Bride and groom walking hand in hand along a garden path in warm evening light.",
    eventType: "wedding",
    sortOrder: 9,
    hotspot: { x: 0.5, y: 0.36, width: 0.9, height: 0.6 },
  },
  {
    key: "event-backdrop-equipment",
    file: "mirori-event-backdrop-equipment-hq.jpg",
    legacyFile: "mirori-event-backdrop-equipment.jpg",
    supersededFiles: ["mirori-event-backdrop-equipment-hd.jpg"],
    serviceId: "service-event-equipment-supplies",
    serviceSlug: "event-equipment-supplies",
    galleryId: "gallery-item-floral-event-backdrop-setup",
    slug: "floral-event-backdrop-setup",
    title: "Floral Event Backdrop Setup",
    categoryId: CATEGORY_IDS.weddings,
    alt: "Elegant floral event backdrop with professional lighting stands.",
    caption: "A floral backdrop with professional lighting stands.",
    description: "Couple posing in front of a floral wall backdrop lit by two studio lights.",
    eventType: "other",
    sortOrder: 10,
    hotspot: { x: 0.5, y: 0.33, width: 0.9, height: 0.6 },
  },
];
