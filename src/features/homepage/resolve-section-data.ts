import {
  getFeaturedFaqs,
  getFeaturedGalleryItems,
  getFeaturedTestimonials,
  getGalleryItems,
  getServices,
} from "@/sanity/lib/content";
import { sanityFetch } from "@/sanity/client";
import { contentTags, featuredEquipmentQuery } from "@/sanity/queries";
import {
  shouldUseDevFixtures,
  devEquipmentFixture,
  devFaqsFixture,
  devGalleryFixture,
  devServicesFixture,
  devTestimonialsFixture,
} from "@/sanity/fixtures/development";
import {
  hasUsableGalleryImage,
  isPublicGalleryEligible,
  mergeManualAndAutomaticGalleryPool,
  selectHomepageGalleryPool,
} from "@/features/gallery/lib/gallery-filters";
import type {
  EquipmentCardContent,
  FaqContent,
  FeatureItemContent,
  GalleryItemContent,
  HomepageSectionContent,
  ServiceCardContent,
  StepItemContent,
  TestimonialContent,
} from "@/types/content";

export type ResolvedHomepageSection =
  | { type: "heroSection"; section: HomepageSectionContent }
  | {
      type: "servicesOverviewSection";
      section: HomepageSectionContent;
      services: ServiceCardContent[];
    }
  | { type: "brandIntroSection"; section: HomepageSectionContent }
  | { type: "experienceOrbitSection"; section: HomepageSectionContent }
  | {
      type: "featuredGallerySection";
      section: HomepageSectionContent;
      items: GalleryItemContent[];
    }
  | {
      type: "testimonialsSection";
      section: HomepageSectionContent;
      testimonials: TestimonialContent[];
    }
  | {
      type: "eventTypesSection";
      section: HomepageSectionContent;
      items: FeatureItemContent[];
    }
  | {
      type: "howItWorksSection";
      section: HomepageSectionContent;
      steps: StepItemContent[];
    }
  | {
      type: "whyChooseSection";
      section: HomepageSectionContent;
      items: FeatureItemContent[];
    }
  | {
      type: "featuredEquipmentSection";
      section: HomepageSectionContent;
      items: EquipmentCardContent[];
    }
  | {
      type: "faqPreviewSection";
      section: HomepageSectionContent;
      faqs: FaqContent[];
    }
  | {
      type: "enquirySection";
      section: HomepageSectionContent;
      services: ServiceCardContent[];
    }
  | { type: "ctaBannerSection"; section: HomepageSectionContent }
  | { type: "richTextSection"; section: HomepageSectionContent };

async function getFeaturedEquipment(limit = 4, preview = false) {
  if (shouldUseDevFixtures()) {
    return devEquipmentFixture.slice(0, limit);
  }
  return (
    (await sanityFetch<EquipmentCardContent[]>({
      query: featuredEquipmentQuery,
      params: { limit },
      preview,
      tags: [contentTags.equipment],
    })) ?? []
  );
}

function asFeatureItems(
  items: HomepageSectionContent["items"],
): FeatureItemContent[] {
  if (!items?.length) return [];
  return items.filter((item): item is FeatureItemContent => {
    return Boolean(item && "title" in item && !("_id" in item));
  });
}

function asGalleryItems(
  items: HomepageSectionContent["items"],
): GalleryItemContent[] {
  if (!items?.length) return [];
  return items.filter((item): item is GalleryItemContent => {
    return Boolean(item && "_id" in item && "media" in item);
  });
}

function asEquipmentItems(
  items: HomepageSectionContent["items"],
): EquipmentCardContent[] {
  if (!items?.length) return [];
  return items.filter((item): item is EquipmentCardContent => {
    return Boolean(item && "_id" in item && "slug" in item && ("mainImage" in item || "availability" in item || "category" in item));
  });
}

export async function resolveHomepageSections(
  sections: HomepageSectionContent[],
  options: { preview?: boolean; useFixtures?: boolean } = {},
): Promise<ResolvedHomepageSection[]> {
  const preview = options.preview ?? false;
  const useFixtures = options.useFixtures ?? shouldUseDevFixtures();
  const resolved: ResolvedHomepageSection[] = [];

  for (const section of sections) {
    switch (section._type) {
      case "heroSection": {
        resolved.push({ type: "heroSection", section });
        break;
      }
      case "servicesOverviewSection": {
        let services = (section.services ?? []).filter(Boolean);
        if (services.length === 0) {
          services = useFixtures
            ? devServicesFixture
            : ((await getServices({ preview })) ?? []);
        }
        if (services.length > 0) {
          resolved.push({ type: "servicesOverviewSection", section, services });
        }
        break;
      }
      case "brandIntroSection": {
        resolved.push({ type: "brandIntroSection", section });
        break;
      }
      case "experienceOrbitSection": {
        const nodes = (section.nodes ?? []).filter(
          (node) => node.enabled !== false && Boolean(node.label?.trim()),
        );
        if (nodes.length > 0 || section.heading) {
          resolved.push({ type: "experienceOrbitSection", section });
        }
        break;
      }
      case "featuredGallerySection": {
        const limit = Math.max(1, section.maxItems ?? 12);
        const manual = asGalleryItems(section.items).filter((item) =>
          useFixtures
            ? item.approvalStatus !== "rejected" && hasUsableGalleryImage(item)
            : isPublicGalleryEligible(item),
        );

        let automatic: GalleryItemContent[] = [];
        if (useFixtures) {
          automatic = selectHomepageGalleryPool(devGalleryFixture, limit);
        } else {
          // Featured first, then fill from the full approved gallery so new
          // publishes enter the homepage pool without editing the homepage doc.
          const featured =
            (await getFeaturedGalleryItems(limit, { preview })) ?? [];
          const all = (await getGalleryItems({ preview })) ?? [];
          automatic = selectHomepageGalleryPool([...featured, ...all], limit);
        }

        // Manual Studio order is preserved; remaining slots auto-fill.
        // Empty manual selection → pure automatic pool.
        const items = useFixtures
          ? mergeManualAndAutomaticGalleryPool(
              manual.filter((item) => item.approvalStatus !== "rejected"),
              automatic,
              limit,
            )
          : mergeManualAndAutomaticGalleryPool(manual, automatic, limit);

        // Always surface the section when configured — empty pool shows a polished fallback
        // only when zero usable approved images exist.
        if (items.length > 0 || section.heading || section.eyebrow) {
          resolved.push({ type: "featuredGallerySection", section, items });
        }
        break;
      }
      case "testimonialsSection": {
        let testimonials = (section.testimonials ?? []).filter(Boolean);
        const limit = section.maxItems ?? 6;
        if (testimonials.length === 0) {
          testimonials = useFixtures
            ? devTestimonialsFixture.slice(0, limit)
            : ((await getFeaturedTestimonials(limit, { preview })) ?? []);
        } else {
          testimonials = testimonials.slice(0, limit);
        }
        // Production: never surface non-approved items even if referenced in CMS
        if (!useFixtures) {
          testimonials = testimonials.filter(
            (item) => item.approvalStatus === "approved",
          );
        }
        if (testimonials.length > 0) {
          resolved.push({ type: "testimonialsSection", section, testimonials });
        }
        break;
      }
      case "eventTypesSection": {
        const items = asFeatureItems(section.items);
        if (items.length > 0) {
          resolved.push({ type: "eventTypesSection", section, items });
        }
        break;
      }
      case "howItWorksSection": {
        const steps = (section.steps ?? []).filter(Boolean);
        if (steps.length > 0) {
          resolved.push({ type: "howItWorksSection", section, steps });
        }
        break;
      }
      case "whyChooseSection": {
        const items = asFeatureItems(section.items);
        if (items.length > 0 || section.heading) {
          resolved.push({ type: "whyChooseSection", section, items });
        }
        break;
      }
      case "featuredEquipmentSection": {
        let items = asEquipmentItems(section.items);
        const limit = section.maxItems ?? 4;
        if (items.length === 0) {
          items = await getFeaturedEquipment(limit, preview);
        } else {
          items = items.slice(0, limit);
        }
        if (items.length > 0) {
          resolved.push({ type: "featuredEquipmentSection", section, items });
        }
        break;
      }
      case "faqPreviewSection": {
        let faqs = (section.faqs ?? []).filter(Boolean);
        const limit = section.maxItems ?? 5;
        if (faqs.length === 0) {
          faqs = useFixtures
            ? devFaqsFixture.slice(0, limit)
            : ((await getFeaturedFaqs(limit, { preview })) ?? []);
        } else {
          faqs = faqs.slice(0, limit);
        }
        if (faqs.length > 0) {
          resolved.push({ type: "faqPreviewSection", section, faqs });
        }
        break;
      }
      case "enquirySection": {
        const services = useFixtures
          ? devServicesFixture
          : ((await getServices({ preview })) ?? []);
        resolved.push({ type: "enquirySection", section, services });
        break;
      }
      case "ctaBannerSection": {
        resolved.push({ type: "ctaBannerSection", section });
        break;
      }
      case "richTextSection": {
        resolved.push({ type: "richTextSection", section });
        break;
      }
      default:
        break;
    }
  }

  return resolved;
}
