/**
 * Isolated demonstration fixtures for local UI work and explicit client-preview deploys.
 *
 * IMPORTANT:
 * - Never import these from production page data loaders by default.
 * - Never use as silent fallbacks when Sanity is unavailable.
 * - Local: MIRORI_USE_DEV_FIXTURES=true and NODE_ENV=development.
 * - Vercel client preview: MIRORI_PREVIEW_MODE=true (server-only; any NODE_ENV).
 * - Treat seeded testimonials and catalogue rows as demonstration content only.
 * - No invented prices, ratings aggregates, or customer identities presented as real.
 */

import { proposedRoutes } from "@/config/routes";
import { enquiryHrefForService } from "@/features/services/lib/service-slugs";
import { isMiroriPreviewMode } from "@/lib/runtime/preview-mode";
import { isSanityConfigured } from "@/sanity/env";
import { localFixtureMedia } from "@/sanity/lib/media";
import type {
  AboutPageContent,
  BlogCategoryContent,
  BlogPostDetailContent,
  ContactPageContent,
  EquipmentCardContent,
  EquipmentCataloguePageContent,
  EquipmentCategorySummary,
  EquipmentDetailContent,
  FaqContent,
  FooterContent,
  GalleryCategorySummary,
  GalleryItemContent,
  GalleryPageContent,
  HomepageContent,
  LegalPageContent,
  LocationPageContent,
  NavigationContent,
  ServiceCardContent,
  ServiceDetailContent,
  SimpleListingPageContent,
  SiteSettingsContent,
  TestimonialContent,
} from "@/types/content";

export const DEV_FIXTURES_FLAG = "MIRORI_USE_DEV_FIXTURES";

/**
 * Whether loaders may serve demonstration fixtures.
 * Production uses them only with MIRORI_PREVIEW_MODE=true and no Sanity project.
 */
export function shouldUseDevFixtures(): boolean {
  // With a real project connected, preview mode only blocks search engines. Demo content
  // must never fill in for something the client has unpublished or deleted.
  if (isMiroriPreviewMode() && !isSanityConfigured()) {
    return true;
  }

  return (
    process.env.NODE_ENV === "development" &&
    process.env.MIRORI_USE_DEV_FIXTURES === "true"
  );
}

export const devSiteSettingsFixture: SiteSettingsContent = {
  siteName: "Mirori",
  tagline: "Extraordinary Event Moments",
  businessDescription:
    "Premium photo booth hire, wedding photography and event equipment across London and the UK.",
  contactEmail: null,
  contactPhone: "+44 7769 398914",
  whatsappNumber: "+44 7769 398914",
  whatsappUrl: "https://wa.me/447769398914",
  whatsappDefaultMessage:
    "Hello Mirori, I'm interested in your event services. Could you please share more details?",
  socialLinks: [
    {
      platform: "instagram",
      label: "Instagram",
      url: "https://www.instagram.com/mirori.events",
    },
    { platform: "facebook", label: "Facebook", url: "https://www.facebook.com/" },
    { platform: "tiktok", label: "TikTok", url: "https://www.tiktok.com/" },
    { platform: "linkedin", label: "LinkedIn", url: "https://www.linkedin.com/" },
  ],
  serviceAreas: ["London", "Manchester", "UK Nationwide"],
  globalCta: {
    label: "Get a Quote",
    href: proposedRoutes.contact,
    style: "primary",
  },
};

export const devNavigationFixture: NavigationContent = {
  title: "Main navigation",
  primaryItems: [
    { label: "Home", href: "/", visible: true },
    {
      label: "Experiences",
      href: proposedRoutes.experiences.photoBooth360,
      visible: true,
      children: [
        {
          label: "360 Photo Booth Hire",
          href: proposedRoutes.experiences.photoBooth360,
          visible: true,
        },
        {
          label: "AI Photo Booth Hire",
          href: proposedRoutes.experiences.aiPhotoBooth,
          visible: true,
        },
        {
          label: "Wedding & Event Photo + Video",
          href: proposedRoutes.experiences.weddingPhotoVideo,
          visible: true,
        },
        {
          label: "Event Equipment & Supplies",
          href: proposedRoutes.experiences.eventEquipment,
          visible: true,
        },
      ],
    },
    { label: "Gallery", href: proposedRoutes.gallery, visible: true },
    { label: "Equipment", href: proposedRoutes.equipment, visible: true },
    { label: "About", href: proposedRoutes.about, visible: true },
    { label: "Blog", href: proposedRoutes.blog, visible: true },
    { label: "Contact", href: proposedRoutes.contact, visible: true },
  ],
  cta: {
    label: "Get a Quote",
    href: proposedRoutes.contact,
    style: "primary",
  },
};

export const devFooterFixture: FooterContent = {
  title: "Site footer",
  description:
    "Premium event experiences, photography and equipment hire across the UK.",
  showContactDetails: true,
  showSocialLinks: true,
  navigationGroups: [
    {
      title: "Explore",
      links: [
        { label: "Home", linkType: "internal", href: proposedRoutes.home },
        {
          label: "Experiences",
          linkType: "internal",
          href: proposedRoutes.experiences.photoBooth360,
        },
        { label: "Gallery", linkType: "internal", href: proposedRoutes.gallery },
        { label: "Equipment", linkType: "internal", href: proposedRoutes.equipment },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About", linkType: "internal", href: proposedRoutes.about },
        { label: "Reviews", linkType: "internal", href: proposedRoutes.reviews },
        { label: "FAQs", linkType: "internal", href: proposedRoutes.faq },
        { label: "Blog", linkType: "internal", href: proposedRoutes.blog },
        { label: "Contact", linkType: "internal", href: proposedRoutes.contact },
      ],
    },
  ],
  legalLinks: [
    { label: "Privacy Policy", linkType: "internal", href: proposedRoutes.privacy },
    { label: "Cookie Policy", linkType: "internal", href: proposedRoutes.cookies },
  ],
  copyrightText: "© MIRORI. All rights reserved.",
};

export const devServicesFixture: ServiceCardContent[] = [
  {
    _id: "dev-service-360",
    title: "360 Photo Booth Hire",
    homepageTitle: "360° Photo Booth",
    slug: "360-photo-booth-hire",
    shortDescription: "Fun 360° videos to remember your event.",
    pricing: null,
    heroMedia: localFixtureMedia(
      "/images/fixtures/services/360.jpg",
      "Guest spinning on a 360 photo booth platform",
      { width: 1600, height: 1200 },
    ),
    featured: true,
    sortOrder: 1,
  },
  {
    _id: "dev-service-ai",
    title: "AI Photo Booth Hire",
    homepageTitle: "AI Photo Booth",
    slug: "ai-photo-booth-hire",
    shortDescription: "Creative AI photos and instant keepsakes.",
    pricing: null,
    heroMedia: localFixtureMedia(
      "/images/fixtures/services/ai.jpg",
      "Sleek white AI photo booth at an event",
      { width: 1600, height: 1200 },
    ),
    featured: true,
    sortOrder: 2,
  },
  {
    _id: "dev-service-wedding",
    title: "Wedding & Event Photo and Video Services",
    homepageTitle: "Wedding Photography",
    slug: "wedding-event-photography",
    shortDescription: "Beautiful photos and videos of your special day.",
    pricing: null,
    heroMedia: localFixtureMedia(
      "/images/fixtures/services/wedding.jpg",
      "Newlywed couple portrait at golden hour",
      { width: 1600, height: 1200 },
    ),
    featured: true,
    sortOrder: 3,
  },
  {
    _id: "dev-service-equipment",
    title: "Event Equipment, Accessories & Consumables",
    homepageTitle: "Event Equipment",
    slug: "event-equipment-supplies",
    shortDescription: "Lighting, backdrops and event essentials.",
    pricing: null,
    heroMedia: localFixtureMedia(
      "/images/fixtures/services/equipment.jpg",
      "Professional event lighting equipment",
      { width: 1600, height: 1200 },
    ),
    featured: true,
    sortOrder: 4,
  },
];

/**
 * Illustrative gallery categories for local UI development only.
 * Not Mirori's confirmed portfolio taxonomy.
 */
export const devGalleryCategoriesFixture: GalleryCategorySummary[] = [
  {
    _id: "dev-gallery-cat-weddings",
    title: "Weddings",
    slug: "weddings",
    description: "Illustrative wedding atmosphere fixtures.",
    sortOrder: 1,
    visible: true,
  },
  {
    _id: "dev-gallery-cat-parties",
    title: "Parties",
    slug: "parties",
    description: "Illustrative celebration and party fixtures.",
    sortOrder: 2,
    visible: true,
  },
  {
    _id: "dev-gallery-cat-booths",
    title: "Photo booths",
    slug: "photo-booths",
    description: "Illustrative booth experience fixtures.",
    sortOrder: 3,
    visible: true,
  },
];

/**
 * Shared gallery fixture records — power homepage, service pages and /gallery/.
 * Clearly illustrative; never treat as real Mirori portfolio.
 */
export const devGalleryFixture: GalleryItemContent[] = [
  {
    _id: "dev-gallery-1",
    title: "Sparkler send-off",
    slug: "sparkler-send-off",
    description: "atmospheric wedding send-off illustration.",
    caption: "Illustrative — replace with approved Mirori portfolio copy.",
    eventType: "wedding",
    locationLabel: "London",
    approvalStatus: "approved",
    featured: true,
    sortOrder: 1,
    category: devGalleryCategoriesFixture[0]!,
    relatedService: {
      _id: "dev-service-wedding",
      title: "Wedding & Event Photo and Video Services",
      slug: "wedding-event-photography",
    },
    media: localFixtureMedia(
      "/images/fixtures/gallery/sparklers.jpg",
      "Couple surrounded by wedding sparklers",
      { width: 1200, height: 1600 },
    ),
  },
  {
    _id: "dev-gallery-2",
    title: "Party portraits",
    slug: "party-portraits",
    description: "guest portrait energy for celebrations.",
    caption: "Illustrative — illustrative party portraits.",
    eventType: "party",
    approvalStatus: "approved",
    featured: true,
    sortOrder: 2,
    category: devGalleryCategoriesFixture[1]!,
    relatedService: {
      _id: "dev-service-ai",
      title: "AI Photo Booth Hire",
      slug: "ai-photo-booth-hire",
    },
    media: localFixtureMedia(
      "/images/fixtures/gallery/friends.jpg",
      "Friends laughing together in colourful sunglasses",
      { width: 1200, height: 1600 },
    ),
  },
  {
    _id: "dev-gallery-3",
    title: "Crowd energy",
    slug: "crowd-energy",
    description: "celebration atmosphere under event lighting.",
    eventType: "festival",
    approvalStatus: "approved",
    featured: true,
    sortOrder: 3,
    category: devGalleryCategoriesFixture[1]!,
    media: localFixtureMedia(
      "/images/fixtures/gallery/crowd.jpg",
      "Guests celebrating under event lighting",
      { width: 1600, height: 1200 },
    ),
  },
  {
    _id: "dev-gallery-4",
    title: "360 glamour",
    slug: "360-glamour",
    description: "360 booth moment illustration.",
    caption: "Illustrative — illustrative 360 booth setup.",
    eventType: "party",
    approvalStatus: "approved",
    featured: true,
    sortOrder: 4,
    category: devGalleryCategoriesFixture[2]!,
    relatedService: {
      _id: "dev-service-360",
      title: "360 Photo Booth Hire",
      slug: "360-photo-booth-hire",
    },
    media: localFixtureMedia(
      "/images/fixtures/gallery/gold-dress.jpg",
      "Guest in a gold dress on a 360 booth",
      { width: 1200, height: 1200 },
    ),
  },
  {
    _id: "dev-gallery-5",
    title: "Booth setup detail",
    slug: "booth-setup-detail",
    description: "polished production setup illustration.",
    eventType: "corporate",
    approvalStatus: "approved",
    featured: false,
    sortOrder: 5,
    category: devGalleryCategoriesFixture[2]!,
    relatedService: {
      _id: "dev-service-ai",
      title: "AI Photo Booth Hire",
      slug: "ai-photo-booth-hire",
    },
    media: localFixtureMedia(
      "/images/fixtures/services/ai.jpg",
      "Illustrative photo booth setup",
      { width: 1600, height: 1200 },
    ),
  },
  {
    _id: "dev-gallery-6",
    title: "Celebration lighting",
    slug: "celebration-lighting",
    description: "lighting atmosphere for events.",
    eventType: "wedding",
    approvalStatus: "approved",
    featured: false,
    sortOrder: 6,
    category: devGalleryCategoriesFixture[0]!,
    relatedService: {
      _id: "dev-service-equipment",
      title: "Event Equipment, Accessories & Consumables",
      slug: "event-equipment-supplies",
    },
    media: localFixtureMedia(
      "/images/fixtures/services/equipment.jpg",
      "Illustrative event lighting atmosphere",
      { width: 1600, height: 1200 },
    ),
  },
];

export const devGalleryPageFixture: GalleryPageContent = {
  title: "Gallery",
  eyebrow: "Our Work",
  heading: "Moments worth remembering.",
  introduction:
    "An illustrative selection of celebration atmospheres Mirori creates — photo booths, photography and polished event production. Development fixtures only until Mirori publishes approved portfolio images.",
  heroMedia: localFixtureMedia(
    "/images/fixtures/gallery/sparklers.jpg",
    "Celebration atmosphere illustration",
    { width: 1200, height: 1600 },
  ),
  cta: {
    label: "Enquire about your event",
    href: proposedRoutes.contact,
    style: "primary",
  },
  seo: {
    metaTitle: "Gallery",
    metaDescription:
      "Explore Mirori's enquiry-led event gallery — photo booths, weddings and celebration atmospheres across London and the UK.",
    canonicalPath: proposedRoutes.gallery,
  },
};

/**
 * Development-only demo testimonials for UI / carousel evaluation.
 * Fictional names and organisations — not genuine Mirori client reviews.
 * Gated by shouldUseDevFixtures(); never used as a production fallback.
 */
export const devTestimonialsFixture: TestimonialContent[] = [
  {
    _id: "dev-testimonial-1",
    authorName: "Sophie Williams",
    designation: "Wedding Client",
    company: null,
    quote:
      "Mirori made our wedding celebration even more special. The photo booth experience was fantastic, and our guests absolutely loved it.",
    rating: 5,
    eventType: "wedding",
    approvalStatus: "approved",
    featured: true,
    sortOrder: 1,
    externalUrl: null,
    ctaLabel: null,
    customerImage: localFixtureMedia(
      "/images/fixtures/testimonials/sophie.jpg",
      "Demo portrait — Sophie Williams (not a real Mirori client)",
      { width: 768, height: 1024 },
    ),
  },
  {
    _id: "dev-testimonial-2",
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
    externalUrl: "https://example.com/demo-case-study",
    ctaLabel: "Read Case Study",
    customerImage: localFixtureMedia(
      "/images/fixtures/testimonials/daniel.jpg",
      "Demo portrait — Daniel Carter (not a real Mirori client)",
      { width: 768, height: 1024 },
    ),
  },
  {
    _id: "dev-testimonial-3",
    authorName: "Olivia Bennett",
    designation: "Private Event Client",
    company: null,
    quote:
      "From the setup to the final experience, everything felt seamless. Our guests had an amazing time.",
    rating: 5,
    eventType: "party",
    approvalStatus: "approved",
    featured: true,
    sortOrder: 3,
    externalUrl: null,
    ctaLabel: null,
    customerImage: localFixtureMedia(
      "/images/fixtures/testimonials/olivia.jpg",
      "Demo portrait — Olivia Bennett (not a real Mirori client)",
      { width: 768, height: 1024 },
    ),
  },
  {
    _id: "dev-testimonial-4",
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
    externalUrl: "https://example.com/demo-review",
    ctaLabel: "View Testimonial",
    customerImage: localFixtureMedia(
      "/images/fixtures/testimonials/james.jpg",
      "Demo portrait — James Morgan (not a real Mirori client)",
      { width: 768, height: 1024 },
    ),
  },
  {
    _id: "dev-testimonial-5",
    authorName: "Amelia Hughes",
    designation: "Birthday Celebration Host",
    company: null,
    quote:
      "Everyone was still talking about the booth the next day. Mirori brought energy and polish to the whole evening.",
    rating: 5,
    eventType: "birthday",
    approvalStatus: "approved",
    featured: true,
    sortOrder: 5,
    externalUrl: null,
    ctaLabel: null,
    customerImage: localFixtureMedia(
      "/images/fixtures/testimonials/amelia.jpg",
      "Demo portrait — Amelia Hughes (not a real Mirori client)",
      { width: 768, height: 1024 },
    ),
  },
];

export const devFaqsFixture: FaqContent[] = [
  {
    _id: "dev-faq-1",
    question: "Do you travel across the UK?",
    answerPlain:
      "Yes — Mirori covers London, Manchester and events nationwide. Exact travel details are confirmed for each booking.",
    category: "travel",
    featured: true,
    sortOrder: 1,
  },
  {
    _id: "dev-faq-2",
    question: "How do I get a quote?",
    answerPlain:
      "Share your event date, location and preferred experience via the enquiry form and the Mirori team will respond with tailored options.",
    category: "booking",
    featured: true,
    sortOrder: 2,
  },
  {
    _id: "dev-faq-3",
    question: "Can packages be customised?",
    answerPlain:
      "Yes. Experiences, extras and equipment can be tailored once Mirori understands your event brief.",
    category: "general",
    featured: true,
    sortOrder: 3,
  },
];

/**
 * Illustrative equipment categories for local UI development only.
 * Not Mirori's confirmed catalogue taxonomy.
 */
export const devEquipmentCategoriesFixture: EquipmentCategorySummary[] = [
  {
    _id: "dev-equipment-cat-lighting",
    title: "Lighting",
    slug: "lighting",
    description: "Illustrative lighting fixtures for polished event atmospheres.",
    sortOrder: 1,
    visible: true,
  },
  {
    _id: "dev-equipment-cat-accessories",
    title: "Accessories",
    slug: "accessories",
    description: "Illustrative guest and booth accessories.",
    sortOrder: 2,
    visible: true,
  },
  {
    _id: "dev-equipment-cat-supplies",
    title: "Supplies",
    slug: "supplies",
    description: "Illustrative consumables and production supplies.",
    sortOrder: 3,
    visible: true,
  },
];

const lightingCategory = devEquipmentCategoriesFixture[0]!;
const accessoriesCategory = devEquipmentCategoriesFixture[1]!;
const suppliesCategory = devEquipmentCategoriesFixture[2]!;

/**
 * Shared equipment fixture records.
 * Same documents power homepage, service pages, catalogue and detail routes.
 * Prices remain empty or POA — never invent Mirori catalogue prices.
 */
export const devEquipmentDetailsFixture: EquipmentDetailContent[] = [
  {
    _id: "dev-equipment-1",
    title: "Event lighting kit",
    slug: "event-lighting-kit",
    shortDescription:
      "Atmospheric lighting support for celebrations. Pricing confirmed directly with Mirori.",
    category: lightingCategory,
    availability: "available",
    featured: true,
    sortOrder: 1,
    pricing: null,
    enquiryCtaLabel: "Enquire about this item",
    mainImage: localFixtureMedia(
      "/images/fixtures/services/equipment.jpg",
      "Event lighting kit illustration",
      { width: 1600, height: 1200 },
    ),
    additionalImages: [
      localFixtureMedia(
        "/images/fixtures/gallery/sparklers.jpg",
        "Atmospheric lighting mood illustration",
        { width: 1600, height: 1200 },
      ),
    ],
    description: [
      {
        _type: "block",
        children: [
          {
            _type: "span",
            text: "Illustrative: an illustrative lighting kit for event atmospheres. Replace with Mirori-approved product details before launch. Availability and pricing are confirmed through enquiry — this is not an online store listing.",
          },
        ],
      },
    ],
    features: [
      {
        title: "Atmosphere-focused",
        description: "Designed to support celebration lighting moods.",
      },
      {
        title: "Enquiry-led supply",
        description: "Mirori advises suitability for your venue and brief.",
      },
    ],
    specifications: [
      { label: "Use case", value: "Illustrative event atmosphere support" },
      { label: "Status", value: "Development fixture — not live inventory" },
    ],
    includedAccessories: ["Sample stands", "Sample cable set"],
    usageNotes: "Note — confirm power, placement and operator needs with Mirori.",
    eventSuitability: [
      { title: "Weddings", description: "Ambient celebration lighting." },
      { title: "Private parties", description: "Mood lighting for guest areas." },
    ],
    relatedServices: [],
    seo: {
      metaTitle: "Event lighting kit",
      metaDescription:
        "Illustrative equipment fixture for Mirori catalogue development. Enquire for real availability.",
      canonicalPath: "/equipment/event-lighting-kit/",
    },
  },
  {
    _id: "dev-equipment-2",
    title: "Guest accessory pack",
    slug: "guest-accessory-pack",
    shortDescription:
      "Illustrative accessories for booth experiences. Price on request.",
    category: accessoriesCategory,
    availability: "available",
    featured: true,
    sortOrder: 2,
    pricing: { priceOnRequest: true, priceLabel: "Price on request" },
    enquiryCtaLabel: "Enquire about this item",
    mainImage: localFixtureMedia(
      "/images/fixtures/services/360.jpg",
      "Event accessories illustration",
      { width: 1600, height: 1200 },
    ),
    additionalImages: [
      localFixtureMedia(
        "/images/fixtures/gallery/friends.jpg",
        "Guest accessory mood illustration",
        { width: 1600, height: 1200 },
      ),
    ],
    description: [
      {
        _type: "block",
        children: [
          {
            _type: "span",
            text: "Illustrative: illustrative guest accessories that complement booth experiences. Confirm contents and pricing with Mirori — not available for online checkout.",
          },
        ],
      },
    ],
    features: [
      {
        title: "Guest-ready presentation",
        description: "Styled for celebration photo moments.",
      },
    ],
    specifications: [
      { label: "Status", value: "Development fixture — not live inventory" },
    ],
    includedAccessories: ["Sample props", "Sample presentation tray"],
    eventSuitability: [
      { title: "Weddings", description: "Guest entertainment extras." },
      { title: "Corporate", description: "Brand-friendly photo moments." },
    ],
    relatedServices: [],
    seo: {
      metaTitle: "Guest accessory pack",
      metaDescription:
        "Illustrative accessories fixture for Mirori catalogue development.",
      canonicalPath: "/equipment/guest-accessory-pack/",
    },
  },
  {
    _id: "dev-equipment-3",
    title: "Print consumables set",
    slug: "print-consumables-set",
    shortDescription:
      "Illustrative print supplies for booth experiences.",
    category: suppliesCategory,
    availability: "available",
    featured: false,
    sortOrder: 3,
    pricing: { priceOnRequest: true },
    enquiryCtaLabel: "Ask about supplies",
    mainImage: localFixtureMedia(
      "/images/fixtures/gallery/gold-dress.jpg",
      "Print consumables illustration",
      { width: 1600, height: 1200 },
    ),
    description: [
      {
        _type: "block",
        children: [
          {
            _type: "span",
            text: "Illustrative: illustrative print consumables. Quantities and paper finishes are confirmed through Mirori after enquiry.",
          },
        ],
      },
    ],
    features: [
      {
        title: "Event-day support",
        description: "Supplies coordinated as part of a Mirori booking where agreed.",
      },
    ],
    specifications: [
      { label: "Status", value: "Development fixture — not live inventory" },
    ],
    includedAccessories: [],
    eventSuitability: [
      { title: "All celebration types", description: "Where print keepsakes are requested." },
    ],
    relatedServices: [],
    seo: {
      metaTitle: "Print consumables set",
      metaDescription: "Illustrative supplies fixture for Mirori catalogue development.",
      canonicalPath: "/equipment/print-consumables-set/",
    },
  },
  {
    _id: "dev-equipment-4",
    title: "Backdrop support kit",
    slug: "backdrop-support-kit",
    shortDescription:
      "Illustrative backdrop support for photo setups. Price on request.",
    category: accessoriesCategory,
    availability: "limited",
    featured: true,
    sortOrder: 4,
    pricing: null,
    enquiryCtaLabel: "Enquire about this item",
    mainImage: localFixtureMedia(
      "/images/fixtures/services/ai.jpg",
      "Backdrop support kit illustration",
      { width: 1600, height: 1200 },
    ),
    description: [
      {
        _type: "block",
        children: [
          {
            _type: "span",
            text: "Illustrative: an illustrative backdrop support kit. Confirm dimensions and finish options with Mirori — this catalogue is enquiry-led, not transactional.",
          },
        ],
      },
    ],
    features: [
      {
        title: "Flexible setups",
        description: "Supports a range of illustrative photo backdrops.",
      },
    ],
    specifications: [
      { label: "Availability note", value: "Limited — confirm via enquiry" },
      { label: "Status", value: "Development fixture — not live inventory" },
    ],
    includedAccessories: ["Sample clamps", "Sample carry bag"],
    usageNotes: "Note — venue space and ceiling height must be confirmed.",
    eventSuitability: [
      { title: "Corporate", description: "Brand backdrop setups." },
      { title: "Weddings", description: "Styled photo corners." },
    ],
    relatedServices: [],
    seo: {
      metaTitle: "Backdrop support kit",
      metaDescription: "Illustrative backdrop fixture for Mirori catalogue development.",
      canonicalPath: "/equipment/backdrop-support-kit/",
    },
  },
];

// Wire related equipment without self-links (same shared records everywhere).
devEquipmentDetailsFixture[0]!.relatedEquipment = [
  toEquipmentCard(devEquipmentDetailsFixture[1]!),
  toEquipmentCard(devEquipmentDetailsFixture[3]!),
];
devEquipmentDetailsFixture[1]!.relatedEquipment = [
  toEquipmentCard(devEquipmentDetailsFixture[0]!),
  toEquipmentCard(devEquipmentDetailsFixture[2]!),
];
devEquipmentDetailsFixture[2]!.relatedEquipment = [
  toEquipmentCard(devEquipmentDetailsFixture[1]!),
];
devEquipmentDetailsFixture[3]!.relatedEquipment = [
  toEquipmentCard(devEquipmentDetailsFixture[0]!),
  toEquipmentCard(devEquipmentDetailsFixture[1]!),
];

function toEquipmentCard(item: EquipmentDetailContent): EquipmentCardContent {
  return {
    _id: item._id,
    title: item.title,
    slug: item.slug,
    shortDescription: item.shortDescription,
    summary: item.summary,
    category: item.category,
    categoryKey: item.categoryKey,
    subcategory: item.subcategory,
    availability: item.availability,
    featured: item.featured,
    sortOrder: item.sortOrder,
    unit: item.unit,
    pricing: item.pricing,
    mainImage: item.mainImage,
    media: item.media,
    enquiryCtaLabel: item.enquiryCtaLabel,
    seo: item.seo,
  };
}

/** Card-shaped view of the shared equipment fixtures. */
export const devEquipmentFixture: EquipmentCardContent[] =
  devEquipmentDetailsFixture.map(toEquipmentCard);

export const devEquipmentCataloguePageFixture: EquipmentCataloguePageContent = {
  title: "Equipment & Supplies",
  eyebrow: "Equipment & Supplies",
  heading: "Discover equipment for polished event experiences.",
  introduction:
    "Browse illustrative catalogue entries Mirori can source or supply for celebrations. This is an enquiry-led catalogue — not an online store. Availability and pricing are confirmed directly with Mirori.",
  heroMedia: localFixtureMedia(
    "/images/fixtures/services/equipment.jpg",
    "Event equipment illustration",
    { width: 1600, height: 1200 },
  ),
  cta: {
    label: "Enquire about equipment",
    href: proposedRoutes.contact,
    style: "primary",
  },
  seo: {
    metaTitle: "Equipment & Supplies",
    metaDescription:
      "Browse Mirori's enquiry-led equipment and supplies catalogue. Discover items and contact the team for sourcing and pricing.",
    canonicalPath: proposedRoutes.equipment,
  },
};

export function getDevEquipmentBySlug(slug: string): EquipmentDetailContent | null {
  return devEquipmentDetailsFixture.find((item) => item.slug === slug) ?? null;
}

/**
 * Full service detail fixtures for `/experiences/[slug]/`.
 * Illustrative copy only — prices remain null until Mirori approves them.
 */
export const devServiceDetailsFixture: ServiceDetailContent[] = [
  {
    ...devServicesFixture[0]!,
    eyebrow: "Signature experience",
    description: [
      {
        _type: "block",
        children: [
          {
            _type: "span",
            text: "Illustrative: the 360 photo booth creates immersive, shareable slow-motion videos for weddings, parties and celebrations. Replace with Mirori-approved service copy before launch.",
          },
        ],
      },
    ],
    features: [
      {
        title: "Immersive 360 capture",
        description: "Guests step onto the platform for cinematic rotating footage.",
        iconKey: "spin",
      },
      {
        title: "Hosted setup",
        description: "Illustrative inclusion — confirm operator and setup details with Mirori.",
        iconKey: "team",
      },
      {
        title: "Share-ready moments",
        description: "Designed for celebration atmospheres and guest entertainment.",
        iconKey: "share",
      },
    ],
    benefits: [
      {
        title: "Guest entertainment",
        description: "A focal point that keeps the dancefloor energy high.",
      },
      {
        title: "Memorable keepsakes",
        description: "Moments guests want to revisit and share after the event.",
      },
    ],
    howItWorks: [
      {
        stepNumber: 1,
        title: "Share your event brief",
        description: "Tell Mirori your date, venue and preferred experience style.",
      },
      {
        stepNumber: 2,
        title: "We plan the setup",
        description: "Space, timing and presentation are tailored to your celebration.",
      },
      {
        stepNumber: 3,
        title: "Enjoy the moment",
        description: "Guests step in, spin and leave with a highlight of the night.",
      },
    ],
    eventTypes: [
      { title: "Weddings", description: "Reception entertainment and guest moments." },
      { title: "Parties", description: "Birthdays, anniversaries and social celebrations." },
      { title: "Corporate", description: "Brand-friendly activations and guest engagement." },
    ],
    gallery: [devGalleryFixture[3]!, devGalleryFixture[1]!],
    faqs: [devFaqsFixture[0]!, devFaqsFixture[1]!],
    testimonials: [devTestimonialsFixture[0]!],
    relatedEquipment: [],
    cta: {
      label: "Get a Quote",
      href: enquiryHrefForService("360-photo-booth-hire"),
      style: "primary",
    },
    secondaryCta: {
      label: "View Gallery",
      href: proposedRoutes.gallery,
      style: "secondary",
    },
    enquiryHeading: "Ready to book a 360 photo booth?",
    enquiryDescription:
      "Share your event details and Mirori will respond with tailored options. Pricing appears only once approved in the CMS.",
    seo: {
      metaTitle: "360 Photo Booth Hire",
      metaDescription:
        "Immersive 360 photo booth hire for weddings, parties and events across London and the UK.",
      canonicalPath: proposedRoutes.experiences.photoBooth360,
    },
  },
  {
    ...devServicesFixture[1]!,
    eyebrow: "Signature experience",
    description: [
      {
        _type: "block",
        children: [
          {
            _type: "span",
            text: "Illustrative: the AI photo booth offers modern creative portrait experiences for guests. Specific AI capabilities should only be published once confirmed by Mirori.",
          },
        ],
      },
    ],
    features: [
      {
        title: "Creative guest portraits",
        description: "A contemporary booth experience designed for shareable moments.",
        iconKey: "sparkle",
      },
      {
        title: "Event-ready presentation",
        description: "Illustrative fixture — confirm styling options with Mirori.",
        iconKey: "booth",
      },
      {
        title: "Flexible celebration fit",
        description: "Suitable for parties, weddings and social events when configured.",
        iconKey: "party",
      },
    ],
    benefits: [
      {
        title: "Conversation starter",
        description: "Gives guests a playful reason to gather and create together.",
      },
      {
        title: "Modern aesthetic",
        description: "Complements polished event production and contemporary venues.",
      },
    ],
    howItWorks: [
      {
        stepNumber: 1,
        title: "Tell us about your celebration",
        description: "Date, venue and guest experience preferences shape the proposal.",
      },
      {
        stepNumber: 2,
        title: "Confirm the experience options",
        description: "Mirori helps select the presentation that fits your event brief.",
      },
      {
        stepNumber: 3,
        title: "Create and celebrate",
        description: "Guests enjoy the booth while your event continues seamlessly.",
      },
    ],
    eventTypes: [
      { title: "Parties", description: "High-energy social celebrations." },
      { title: "Weddings", description: "A modern entertainment moment for guests." },
      { title: "Corporate", description: "Interactive activations with a contemporary feel." },
    ],
    gallery: [devGalleryFixture[1]!, devGalleryFixture[2]!],
    faqs: [devFaqsFixture[1]!, devFaqsFixture[2]!],
    testimonials: [devTestimonialsFixture[0]!],
    relatedEquipment: [],
    cta: {
      label: "Get a Quote",
      href: enquiryHrefForService("ai-photo-booth-hire"),
      style: "primary",
    },
    secondaryCta: {
      label: "View Gallery",
      href: proposedRoutes.gallery,
      style: "secondary",
    },
    enquiryHeading: "Interested in an AI photo booth?",
    enquiryDescription:
      "Enquire for availability and options. Do not treat fixture copy as a confirmed capability list.",
    seo: {
      metaTitle: "AI Photo Booth Hire",
      metaDescription:
        "Modern AI photo booth hire for celebrations across London and the UK. Enquire for Mirori-approved details.",
      canonicalPath: proposedRoutes.experiences.aiPhotoBooth,
    },
  },
  {
    ...devServicesFixture[2]!,
    eyebrow: "Photography & film",
    description: [
      {
        _type: "block",
        children: [
          {
            _type: "span",
            text: "Illustrative: wedding and event photography with optional video coverage. Deliverables, packages and style notes should be confirmed with Mirori before publishing live claims.",
          },
        ],
      },
    ],
    features: [
      {
        title: "Wedding coverage",
        description: "Editorial photography for ceremonies, receptions and quiet moments.",
        iconKey: "wedding",
      },
      {
        title: "Event storytelling",
        description: "Coverage shaped around atmosphere, emotion and detail.",
        iconKey: "camera",
      },
      {
        title: "Optional film",
        description: "Video can be discussed as part of a tailored Mirori proposal.",
        iconKey: "video",
      },
    ],
    benefits: [
      {
        title: "Natural storytelling",
        description: "A calm, observational approach that keeps the day feeling genuine.",
      },
      {
        title: "Polished presentation",
        description: "Imagery designed to sit comfortably alongside Mirori’s event aesthetic.",
      },
    ],
    howItWorks: [
      {
        stepNumber: 1,
        title: "Share your day",
        description: "Timeline, venues and must-have moments help shape coverage.",
      },
      {
        stepNumber: 2,
        title: "Plan the approach",
        description: "Photography and optional film are tailored to your celebration.",
      },
      {
        stepNumber: 3,
        title: "Relive the memories",
        description: "Receive the agreed deliverables once Mirori confirms the package.",
      },
    ],
    eventTypes: [
      { title: "Weddings", description: "Full or part-day coverage options by enquiry." },
      { title: "Private events", description: "Anniversaries, parties and intimate celebrations." },
      { title: "Corporate", description: "Refined event photography for professional occasions." },
    ],
    gallery: [devGalleryFixture[0]!, devGalleryFixture[1]!],
    faqs: [devFaqsFixture[0]!, devFaqsFixture[2]!],
    testimonials: [devTestimonialsFixture[0]!],
    relatedEquipment: [],
    cta: {
      label: "Enquire about coverage",
      href: enquiryHrefForService("wedding-event-photography"),
      style: "primary",
    },
    secondaryCta: {
      label: "View Gallery",
      href: proposedRoutes.gallery,
      style: "secondary",
    },
    enquiryHeading: "Plan your wedding or event coverage",
    enquiryDescription:
      "Tell Mirori about your celebration. Pricing remains enquiry-based until approved content is published.",
    seo: {
      metaTitle: "Wedding & Event Photography",
      metaDescription:
        "Wedding and event photography and film services across London and the UK.",
      canonicalPath: proposedRoutes.experiences.weddingPhotoVideo,
    },
  },
  {
    ...devServicesFixture[3]!,
    eyebrow: "Equipment & supplies",
    description: [
      {
        _type: "block",
        children: [
          {
            _type: "span",
            text: "Illustrative: event equipment, accessories and consumables to support polished productions. Individual catalogue items and prices are managed as equipment documents — not invented here.",
          },
        ],
      },
    ],
    features: [
      {
        title: "Lighting essentials",
        description: "Support atmospheric setups for booths and event spaces.",
        iconKey: "lighting",
      },
      {
        title: "Accessories",
        description: "Guest-facing extras and practical hire add-ons by enquiry.",
        iconKey: "accessories",
      },
      {
        title: "Consumables",
        description: "Event-ready supplies coordinated through Mirori where available.",
        iconKey: "supplies",
      },
    ],
    benefits: [
      {
        title: "One coordinated request",
        description: "Ask about equipment alongside booths or photography in a single enquiry.",
      },
      {
        title: "Catalogue-led updates",
        description: "Featured items stay editable in Sanity without template changes.",
      },
    ],
    howItWorks: [
      {
        stepNumber: 1,
        title: "Browse or enquire",
        description: "Share the items or categories you need for your event.",
      },
      {
        stepNumber: 2,
        title: "Confirm availability",
        description: "Mirori advises on suitability, quantities and timing.",
      },
      {
        stepNumber: 3,
        title: "Deliver the setup",
        description: "Equipment is coordinated as part of your wider Mirori booking where agreed.",
      },
    ],
    eventTypes: [
      { title: "Weddings", description: "Lighting and accessories that polish the celebration." },
      { title: "Corporate", description: "Practical hire support for professional events." },
      { title: "Private parties", description: "Extras that complete a guest-ready setup." },
    ],
    gallery: [devGalleryFixture[2]!],
    faqs: [devFaqsFixture[1]!, devFaqsFixture[2]!],
    testimonials: [],
    relatedEquipment: devEquipmentFixture,
    pricing: { priceOnRequest: true, priceLabel: "Price on request" },
    cta: {
      label: "Enquire about equipment",
      href: enquiryHrefForService("event-equipment-supplies"),
      style: "primary",
    },
    secondaryCta: {
      label: "Browse Equipment",
      href: proposedRoutes.equipment,
      style: "secondary",
    },
    enquiryHeading: "Need event equipment or supplies?",
    enquiryDescription:
      "Tell Mirori what you need. Individual item prices stay empty or POA until approved in the CMS.",
    seo: {
      metaTitle: "Event Equipment & Supplies",
      metaDescription:
        "Event equipment, accessories and consumables for Mirori experiences across London and the UK.",
      canonicalPath: proposedRoutes.experiences.eventEquipment,
    },
  },
];

export function getDevServiceBySlug(slug: string): ServiceDetailContent | null {
  return devServiceDetailsFixture.find((service) => service.slug === slug) ?? null;
}

export const devHomepageFixture: HomepageContent = {
  title: "Homepage",
  seo: {
    metaTitle: "Extraordinary Event Moments",
    metaDescription:
      "Premium photo booth hire, wedding photography and event equipment across London and the UK.",
  },
  sections: [
    {
      _type: "servicesOverviewSection",
      _key: "services",
      visible: true,
      heading: "Our services",
      cta: {
        label: "Explore",
        href: proposedRoutes.experiences.photoBooth360,
        style: "secondary",
      },
      services: devServicesFixture,
    },
    {
      _type: "brandIntroSection",
      _key: "intro",
      visible: true,
      heading: "Premium Event Experiences",
      eyebrow: "by Mirori.",
      description:
        "We provide photo booths, photography and event equipment for weddings, parties and special events.",
    },
    {
      _type: "experienceOrbitSection",
      _key: "orbit",
      visible: true,
      eyebrow: "THE MIRORI EXPERIENCE",
      heading: "Everything for an extraordinary event.",
      description:
        "From unforgettable photo booth experiences to beautiful event photography and bespoke equipment, we bring every detail together.",
      centreLabel: "MIRORI",
      animationPreset: "standard",
      cta: {
        label: "Explore our experiences",
        href: proposedRoutes.experiences.photoBooth360,
        style: "primary",
      },
      nodes: [
        {
          _key: "orbit-360",
          label: "360° Photo Booth",
          iconKey: "spin",
          orbit: "inner",
          enabled: true,
          sortOrder: 1,
          service: devServicesFixture[0]!,
        },
        {
          _key: "orbit-ai",
          label: "AI Photo Booth",
          iconKey: "sparkle",
          orbit: "inner",
          enabled: true,
          sortOrder: 2,
          service: devServicesFixture[1]!,
        },
        {
          _key: "orbit-wedding",
          label: "Wedding Photography",
          iconKey: "wedding",
          orbit: "middle",
          enabled: true,
          sortOrder: 3,
          service: devServicesFixture[2]!,
        },
        {
          _key: "orbit-event-photo",
          label: "Event Photography",
          iconKey: "camera",
          orbit: "middle",
          enabled: true,
          sortOrder: 4,
          service: devServicesFixture[2]!,
        },
        {
          _key: "orbit-equipment",
          label: "Event Equipment",
          iconKey: "lighting",
          orbit: "middle",
          enabled: true,
          sortOrder: 5,
          service: devServicesFixture[3]!,
        },
        {
          _key: "orbit-corporate",
          label: "Corporate Events",
          iconKey: "calendar",
          orbit: "outer",
          enabled: true,
          sortOrder: 6,
          href: proposedRoutes.contact,
        },
        {
          _key: "orbit-guest",
          label: "Guest Experiences",
          iconKey: "party",
          orbit: "outer",
          enabled: true,
          sortOrder: 7,
          href: proposedRoutes.gallery,
        },
        {
          _key: "orbit-sourcing",
          label: "Bespoke Sourcing",
          iconKey: "accessories",
          orbit: "outer",
          enabled: true,
          sortOrder: 8,
          href: proposedRoutes.equipment,
        },
      ],
    },
    {
      _type: "featuredGallerySection",
      _key: "gallery",
      visible: true,
      eyebrow: "Our Gallery",
      heading: "Real Events. Real Moments.",
      description: "A look at the events, setups and experiences we've created.",
      cta: {
        label: "View Gallery →",
        href: proposedRoutes.gallery,
        style: "primary",
      },
      items: [],
      enableAutoRotation: true,
      maxItems: 12,
    },
    {
      _type: "whyChooseSection",
      _key: "why",
      visible: true,
      heading: "Why Mirori",
      items: [
        {
          title: "Tailored Experiences",
          description: "Solutions designed for your event.",
          iconKey: "camera",
        },
        {
          title: "Professional Team",
          description: "Friendly and experienced support.",
          iconKey: "team",
        },
        {
          title: "UK-Wide Coverage",
          description: "Events across London and beyond.",
          iconKey: "map",
        },
        {
          title: "For Every Occasion",
          description: "Weddings, parties and corporate events.",
          iconKey: "calendar",
        },
      ],
    },
    {
      _type: "testimonialsSection",
      _key: "testimonials",
      visible: true,
      heading: "Kind Words, Lasting Impressions.",
      description:
        "Real experiences from the people who make every Mirori moment special.",
      testimonials: devTestimonialsFixture,
      maxItems: 6,
    },
    {
      _type: "enquirySection",
      _key: "enquiry",
      visible: true,
      heading: "Plan Your Event with Mirori.",
      description: "Tell us about your event and we'll get back to you with a quote.",
      cta: {
        label: "Get a Quote →",
        href: proposedRoutes.contact,
        style: "primary",
      },
    },
  ],
};

export const devAboutPageFixture: AboutPageContent = {
  title: "About Mirori",
  eyebrow: "Our story",
  heading: "Celebrations crafted with care.",
  intro:
    "Mirori creates premium photo booth experiences, photography and event production for weddings, parties and corporate occasions across London and the UK.",
  heroMedia: localFixtureMedia(
    "/images/fixtures/services/wedding.jpg",
    "Wedding celebration atmosphere",
    { width: 1600, height: 1200 },
  ),
  cta: { label: "Get a Quote", href: proposedRoutes.contact, style: "primary" },
  secondaryCta: {
    label: "View Gallery",
    href: proposedRoutes.gallery,
    style: "secondary",
  },
  storyHeading: "Why Mirori exists",
  brandStory: [
    {
      _type: "block",
      children: [
        {
          _type: "span",
          text: "Brand story — Mirori exists to turn high-energy celebrations into polished, shareable memories. Replace with Mirori-approved About copy before launch.",
        },
      ],
    },
  ],
  storyMedia: localFixtureMedia(
    "/images/fixtures/hero/main.jpg",
    "Friends celebrating at an event",
    { width: 1600, height: 1200 },
  ),
  highlightedStatement:
    "Statement — thoughtful planning, premium presentation and calm professionals on the day.",
  missionHeading: "Mission",
  mission:
    "Deliver extraordinary event experiences through immersive booths, elegant photography and dependable production support.",
  visionHeading: "Vision",
  vision:
    "To be the trusted creative partner for celebrations that deserve to be remembered — across London, Manchester and nationwide.",
  values: [
    {
      title: "Premium quality",
      description: "Polished setups and presentation for events that matter.",
    },
    {
      title: "Guest-first energy",
      description: "Experiences designed to delight guests without disrupting the flow.",
    },
    {
      title: "Clear communication",
      description: "Straightforward planning from enquiry through event day.",
    },
  ],
  approachHeading: "How we work with you",
  approachDescription:
    "A straightforward path from first conversation to the final shared memory.",
  approachSteps: [
    {
      stepNumber: 1,
      title: "Share your brief",
      description: "Date, venue, guest count and the experience you have in mind.",
    },
    {
      stepNumber: 2,
      title: "Tailor the plan",
      description: "Mirori shapes booths, photography or equipment around your celebration.",
    },
    {
      stepNumber: 3,
      title: "Deliver on the day",
      description: "A calm team, polished setup and moments worth keeping.",
    },
  ],
  teamHeading: "Meet the team",
  teamMembers: [],
  servicesHeading: "Signature experiences",
  servicesDescription:
    "Four enquiry-led services — choose the Mirori experience that fits your event.",
  featuredServices: devServicesFixture,
  galleryHeading: "Atmosphere in focus",
  featuredGallery: devGalleryFixture.slice(0, 4),
  closingHeading: "Ready to plan your celebration?",
  closingDescription:
    "Tell Mirori about your event and receive a tailored quote for photo booths, photography or equipment.",
  closingCta: { label: "Get a Quote", href: proposedRoutes.contact, style: "primary" },
  closingSecondaryCta: {
    label: "View Reviews",
    href: proposedRoutes.reviews,
    style: "secondary",
  },
  seo: {
    metaTitle: "About Mirori",
    metaDescription:
      "Learn about Mirori — premium photo booth hire, wedding photography and event equipment across London and the UK.",
    canonicalPath: proposedRoutes.about,
  },
};

export const devReviewsPageFixture: SimpleListingPageContent = {
  title: "Reviews",
  eyebrow: "Kind words",
  heading: "Stories from celebrations we've supported.",
  introduction:
    "Approved client testimonials will appear here once Mirori publishes them. Sample entries for local development — not genuine reviews.",
  cta: {
    label: "Plan your event",
    href: proposedRoutes.contact,
    style: "primary",
  },
  seo: {
    metaTitle: "Reviews",
    metaDescription:
      "Read what clients say about Mirori photo booth hire, photography and event experiences across London and the UK.",
    canonicalPath: proposedRoutes.reviews,
  },
};

export const devFaqPageFixture: SimpleListingPageContent = {
  title: "FAQ",
  eyebrow: "Questions",
  heading: "Answers before you enquire.",
  introduction:
    "Quick answers about booking, travel and packages. Contact Mirori for anything specific to your venue or date.",
  cta: {
    label: "Still have questions?",
    href: proposedRoutes.contact,
    style: "primary",
  },
  seo: {
    metaTitle: "FAQ",
    metaDescription:
      "Frequently asked questions about Mirori photo booth hire, photography and event equipment across London and the UK.",
    canonicalPath: proposedRoutes.faq,
  },
};

export const devBlogIndexPageFixture: SimpleListingPageContent = {
  title: "Blog",
  eyebrow: "Insights",
  heading: "Ideas for unforgettable events.",
  introduction:
    "Articles and inspiration from the Mirori team. Development sample posts for local UI work.",
  cta: {
    label: "Get a Quote",
    href: proposedRoutes.contact,
    style: "primary",
  },
  seo: {
    metaTitle: "Blog",
    metaDescription:
      "Event inspiration, photo booth ideas and celebration planning from Mirori.",
    canonicalPath: proposedRoutes.blog,
  },
};

export const devContactPageFixture: ContactPageContent = {
  title: "Contact Mirori",
  eyebrow: "START YOUR ENQUIRY",
  headingLead: "Tell us about",
  headingAccent: "your event.",
  introduction:
    "Share a few details about your wedding, celebration or corporate event and the Mirori team will help you choose the right experience.",
  heroMedia: null,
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
  privacyPolicyUrl: "https://mirori.co.uk/privacy-policy/",
  reassurancePoints: [
    {
      title: "PERSONAL SERVICE",
      description: "We'll help you find the right experience for your event.",
      iconKey: "sparkle",
    },
    {
      title: "TAILORED QUOTES",
      description: "Every enquiry is reviewed based on your event requirements.",
      iconKey: "premium",
    },
    {
      title: "FRIENDLY GUIDANCE",
      description: "Not sure what you need? Tell us about your plans and we'll help.",
      iconKey: "team",
    },
  ],
  successHeading: "THANK YOU FOR YOUR ENQUIRY",
  successMessage:
    "Your details have been received. The Mirori team will be in touch to discuss your event.",
  errorMessage: "We could not send your enquiry. Please try again shortly.",
  privacyNotice: null,
  mapEmbedUrl: null,
  cta: null,
  seo: {
    metaTitle: "Contact | Plan your event with Mirori",
    metaDescription:
      "Enquire about Mirori photo booth hire, wedding photography and event equipment across London and the UK.",
    canonicalPath: proposedRoutes.contact,
  },
};

export const devBlogCategoriesFixture: BlogCategoryContent[] = [
  {
    _id: "dev-blog-cat-planning",
    title: "Event planning",
    slug: "event-planning",
    description: "Category for local blog UI development.",
  },
];

export const devBlogPostsFixture: BlogPostDetailContent[] = [
  {
    _id: "dev-blog-post-1",
    title: "Planning a memorable photo booth moment",
    slug: "fixture-planning-photo-booth-moment",
    excerpt:
      "Illustrative article about guest flow and booth placement for celebrations.",
    featuredImage: localFixtureMedia(
      "/images/fixtures/gallery/gold-dress.jpg",
      "Guest on a 360 photo booth",
      { width: 1200, height: 1200 },
    ),
    authorName: "Mirori Editorial",
    publishedAt: "2025-01-15T10:00:00.000Z",
    updatedAt: "2025-01-15T10:00:00.000Z",
    aiGeneratedDraft: true,
    categories: [devBlogCategoriesFixture[0]!],
    tags: ["fixture", "photo-booth"],
    body: [
      {
        _type: "block",
        children: [
          {
            _type: "span",
            text: "This is a development fixture blog post. Replace with Mirori-approved articles before launch. It describes general planning considerations without inventing specific Mirori packages or prices.",
          },
        ],
      },
      {
        _type: "block",
        children: [
          {
            _type: "span",
            text: "Think about guest flow, lighting and how the booth complements your wider celebration timeline. Mirori confirms practical recommendations after understanding your venue and brief.",
          },
        ],
      },
    ],
    relatedServices: [devServicesFixture[0]!],
    relatedArticles: [],
    seo: {
      metaTitle: "Planning a memorable photo booth moment",
      metaDescription: "Development fixture blog article for Mirori website UI work.",
      canonicalPath: "/blog/fixture-planning-photo-booth-moment/",
    },
  },
];

export function getDevBlogPostBySlug(slug: string): BlogPostDetailContent | null {
  return devBlogPostsFixture.find((post) => post.slug === slug) ?? null;
}

export function listDevBlogSlugs(): string[] {
  return devBlogPostsFixture.map((post) => post.slug);
}

export const devLocationPagesFixture: LocationPageContent[] = [
  {
    _id: "dev-location-london",
    title: "London",
    slug: "london",
    eyebrow: "Service area",
    introduction:
      "Mirori supports weddings, parties and corporate events across London. confirm coverage and logistics with Mirori for your venue.",
    summary: "Photo booth hire, photography and event equipment enquiries in London.",
    body: [
      {
        _type: "block",
        children: [
          {
            _type: "span",
            text: "Mirori supports events across London. Travel and setup details are confirmed per booking — no invented studio addresses.",
          },
        ],
      },
    ],
    heroMedia: localFixtureMedia(
      "/images/fixtures/gallery/sparklers.jpg",
      "London celebration atmosphere",
      { width: 1200, height: 1600 },
    ),
    relevantServices: devServicesFixture.slice(0, 3),
    faqs: devFaqsFixture,
    galleryItems: devGalleryFixture.slice(0, 3),
    cta: { label: "Enquire for London", href: proposedRoutes.contact, style: "primary" },
    sortOrder: 1,
    seo: {
      metaTitle: "London event experiences",
      metaDescription:
        "Mirori photo booth hire, photography and event equipment for London celebrations.",
      canonicalPath: proposedRoutes.locations.london,
    },
  },
  {
    _id: "dev-location-manchester",
    title: "Manchester",
    slug: "manchester",
    eyebrow: "Service area",
    introduction:
      "Celebration experiences for Manchester and the wider North West.",
    summary: "Enquiry-led Mirori services for Manchester events.",
    body: [
      {
        _type: "block",
        children: [
          {
            _type: "span",
            text: "Contact Mirori to confirm Manchester date availability and travel for your venue.",
          },
        ],
      },
    ],
    heroMedia: localFixtureMedia(
      "/images/fixtures/gallery/crowd.jpg",
      "Celebration atmosphere",
      { width: 1600, height: 1200 },
    ),
    relevantServices: devServicesFixture,
    faqs: devFaqsFixture.slice(0, 2),
    galleryItems: devGalleryFixture.slice(1, 4),
    cta: {
      label: "Enquire for Manchester",
      href: proposedRoutes.contact,
      style: "primary",
    },
    sortOrder: 2,
    seo: {
      metaTitle: "Manchester event experiences",
      metaDescription:
        "Mirori photo booth hire, photography and event equipment for Manchester celebrations.",
      canonicalPath: proposedRoutes.locations.manchester,
    },
  },
  {
    _id: "dev-location-uk-wide",
    title: "UK-wide",
    slug: "uk-wide",
    eyebrow: "Nationwide",
    introduction:
      "Nationwide event support beyond London and Manchester. availability is confirmed for each enquiry.",
    summary: "UK-wide photo booth, photography and equipment enquiries.",
    body: [
      {
        _type: "block",
        children: [
          {
            _type: "span",
            text: "Mirori discusses travel, timing and crew needs when you enquire — availability is confirmed for each booking.",
          },
        ],
      },
    ],
    heroMedia: localFixtureMedia(
      "/images/fixtures/services/wedding.jpg",
      "UK celebration atmosphere",
      { width: 1600, height: 1200 },
    ),
    relevantServices: devServicesFixture,
    faqs: [devFaqsFixture[0]!],
    galleryItems: devGalleryFixture.slice(2, 5),
    cta: { label: "Enquire nationwide", href: proposedRoutes.contact, style: "primary" },
    sortOrder: 3,
    seo: {
      metaTitle: "UK-wide event experiences",
      metaDescription:
        "Mirori photo booth hire, photography and event equipment for celebrations across the UK.",
      canonicalPath: proposedRoutes.locations.ukWide,
    },
  },
];

export function getDevLocationBySlug(slug: string): LocationPageContent | null {
  return devLocationPagesFixture.find((page) => page.slug === slug) ?? null;
}

export const devLegalPagesFixture: LegalPageContent[] = [
  {
    _id: "dev-legal-privacy",
    title: "Privacy Policy",
    slug: "privacy-policy",
    pageType: "privacy",
    body: [
      {
        _type: "block",
        children: [
          {
            _type: "span",
            text: "DRAFT — awaiting legal review. This fixture privacy policy is placeholder copy for development only and is not legal advice. Mirori must replace it with counsel-approved text before launch.",
          },
        ],
      },
      {
        _type: "block",
        children: [
          {
            _type: "span",
            text: "When live, this page will explain how Mirori collects and uses enquiry information, website analytics and marketing preferences in line with applicable UK privacy law.",
          },
        ],
      },
    ],
    effectiveDate: null,
    lastUpdated: "2025-01-01",
    seo: {
      metaTitle: "Privacy Policy",
      metaDescription: "How Mirori handles personal information. Draft fixture pending legal review.",
      canonicalPath: proposedRoutes.privacy,
    },
  },
  {
    _id: "dev-legal-cookies",
    title: "Cookie Policy",
    slug: "cookie-policy",
    pageType: "cookies",
    body: [
      {
        _type: "block",
        children: [
          {
            _type: "span",
            text: "DRAFT — awaiting legal review. This fixture cookie policy is placeholder copy for development only and is not legal advice.",
          },
        ],
      },
      {
        _type: "block",
        children: [
          {
            _type: "span",
            text: "When live, this page will describe essential cookies, analytics preferences and how visitors can manage consent on mirori.co.uk.",
          },
        ],
      },
    ],
    effectiveDate: null,
    lastUpdated: "2025-01-01",
    seo: {
      metaTitle: "Cookie Policy",
      metaDescription: "How Mirori uses cookies. Draft fixture pending legal review.",
      canonicalPath: proposedRoutes.cookies,
    },
  },
];

export function getDevLegalBySlug(slug: string): LegalPageContent | null {
  return devLegalPagesFixture.find((page) => page.slug === slug) ?? null;
}
