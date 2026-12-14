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
    title: "Service panels",
    description: "Four full-bleed photographic service panels.",
  },
  brandIntroSection: {
    type: "brandIntroSection",
    title: "Brand introduction",
    description: "Editorial brand statement below the service panels.",
  },
  experienceOrbitSection: {
    type: "experienceOrbitSection",
    title: "Experience orbit",
    description: "Animated Mirori experience orbit with revolving service nodes.",
  },
  featuredGallerySection: {
    type: "featuredGallerySection",
    title: "Featured gallery",
    description: "Featured or selected gallery items.",
  },
  whyChooseSection: {
    type: "whyChooseSection",
    title: "Benefits",
    description: "Business benefits strip with icons.",
  },
  enquirySection: {
    type: "enquirySection",
    title: "Enquiry form",
    description: "Homepage quote form using the Phase 4 enquiry API.",
  },
  heroSection: {
    type: "heroSection",
    title: "Hero",
    description: "Legacy polaroid hero (optional).",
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
