import {
  HOMEPAGE_SECTION_TYPES,
  isHomepageSectionType,
  type HomepageSectionType,
} from "@/sanity/lib/validation";
import type { HomepageSectionContent } from "@/types/content";

/**
 * Typed section registry for the frontend.
 * Only these `_type` values may be rendered. Unknown types are skipped safely.
 */
export type SectionRegistryEntry = {
  type: HomepageSectionType;
  title: string;
  description: string;
};

export const sectionRegistry: Record<HomepageSectionType, SectionRegistryEntry> = {
  servicesOverviewSection: {
    type: "servicesOverviewSection",
    title: "Primary service panels",
    description:
      "Four full-bleed photographic service panels plus the services marquee. Always first under the navbar.",
  },
  brandIntroSection: {
    type: "brandIntroSection",
    title: "Brand introduction",
    description: "Premium typewriter section with wave graphics — directly after the marquee.",
  },
  experienceOrbitSection: {
    type: "experienceOrbitSection",
    title: "Experience orbit",
    description: "Animated Mirori experience orbit with revolving service nodes.",
  },
  featuredGallerySection: {
    type: "featuredGallerySection",
    title: "Featured gallery",
    description: "Real Events. Real Moments. gallery highlights.",
  },
  whyChooseSection: {
    type: "whyChooseSection",
    title: "Why Mirori",
    description: "Benefits strip with icons (supporting media optional).",
  },
  enquirySection: {
    type: "enquirySection",
    title: "Enquiry form",
    description: "Homepage quote form using the Phase 4 enquiry API.",
  },
  heroSection: {
    type: "heroSection",
    title: "Hero collage",
    description:
      "Optional polaroid collage. Keep Show on website off to match the live Mirori homepage layout.",
  },
  testimonialsSection: {
    type: "testimonialsSection",
    title: "Testimonials",
    description: "Approved customer reviews.",
  },
  eventTypesSection: {
    type: "eventTypesSection",
    title: "Event types",
    description: "Event categories Mirori supports.",
  },
  howItWorksSection: {
    type: "howItWorksSection",
    title: "How it works",
    description: "Step-by-step booking / experience flow.",
  },
  featuredEquipmentSection: {
    type: "featuredEquipmentSection",
    title: "Featured equipment",
    description: "Featured equipment and supplies.",
  },
  faqPreviewSection: {
    type: "faqPreviewSection",
    title: "FAQ preview",
    description: "Short FAQ list with optional CTA.",
  },
  ctaBannerSection: {
    type: "ctaBannerSection",
    title: "Enquiry CTA banner",
    description: "Final enquiry call to action.",
  },
  richTextSection: {
    type: "richTextSection",
    title: "Rich text",
    description: "Reusable long-form content block.",
  },
};

export function getRegisteredSectionTypes(): HomepageSectionType[] {
  return [...HOMEPAGE_SECTION_TYPES];
}

export function isRegisteredSectionType(type: string): type is HomepageSectionType {
  return isHomepageSectionType(type);
}

export function selectRenderableSections(
  sections: HomepageSectionContent[] | null | undefined,
): HomepageSectionContent[] {
  if (!sections?.length) return [];

  return sections.filter((section) => {
    if (!section || typeof section._type !== "string") return false;
    if (!isRegisteredSectionType(section._type)) return false;
    if (section.visible === false) return false;
    return true;
  });
}

/**
 * Live Mirori homepage order (source of truth):
 * panels (+ marquee) → brand intro → orbit → gallery → why → testimonials → enquiry
 *
 * Optional sections (hero collage, etc.) keep relative Studio order after the
 * canonical blocks so they cannot displace the primary layout.
 */
export const CANONICAL_HOMEPAGE_SECTION_ORDER = [
  "servicesOverviewSection",
  "brandIntroSection",
  "experienceOrbitSection",
  "featuredGallerySection",
  "whyChooseSection",
  "testimonialsSection",
  "enquirySection",
] as const;

export function canonicalizeHomepageSectionOrder(
  sections: HomepageSectionContent[],
): HomepageSectionContent[] {
  if (sections.length <= 1) return sections;

  const pinned: HomepageSectionContent[] = [];
  const used = new Set<string>();

  for (const type of CANONICAL_HOMEPAGE_SECTION_ORDER) {
    const match = sections.find((section) => section._type === type);
    if (match) {
      pinned.push(match);
      used.add(match._key);
    }
  }

  const remainder = sections.filter((section) => !used.has(section._key));
  return [...pinned, ...remainder];
}
