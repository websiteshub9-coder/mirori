import { brandIntroSection } from "./brandIntroSection";
import { ctaBannerSection } from "./ctaBannerSection";
import { enquirySection } from "./enquirySection";
import { eventTypesSection } from "./eventTypesSection";
import { faqPreviewSection } from "./faqPreviewSection";
import { featuredEquipmentSection } from "./featuredEquipmentSection";
import { featuredGallerySection } from "./featuredGallerySection";
import { heroSection } from "./heroSection";
import { howItWorksSection } from "./howItWorksSection";
import { richTextSection } from "./richTextSection";
import { servicesOverviewSection } from "./servicesOverviewSection";
import { testimonialsSection } from "./testimonialsSection";
import { whyChooseSection } from "./whyChooseSection";

export const sectionTypes = [
  servicesOverviewSection,
  brandIntroSection,
  featuredGallerySection,
  whyChooseSection,
  enquirySection,
  heroSection,
  testimonialsSection,
  eventTypesSection,
  howItWorksSection,
  featuredEquipmentSection,
  faqPreviewSection,
  ctaBannerSection,
  richTextSection,
];

/** Used by homepage (and reusable page builders) as a typed section union. */
export const pageSectionMembers = sectionTypes.map((section) => ({ type: section.name }));
