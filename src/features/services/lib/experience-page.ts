import { stegaClean } from "next-sanity";

import { proposedRoutes } from "@/config/routes";
import { isPublicGalleryEligible } from "@/features/gallery/lib/gallery-filters";
import { enquiryHrefForService } from "@/features/services/lib/service-slugs";
import { resolveMediaRef } from "@/sanity/lib/media";
import type {
  CtaContent,
  EquipmentCardContent,
  GalleryItemContent,
  MediaRefContent,
  ServiceCardContent,
  ServiceDetailContent,
  ServiceGalleryEntry,
} from "@/types/content";

/** In-page target for the hero "Explore the Experience" button. */
export const EXPERIENCE_ANCHOR_ID = "experience";
/** Homepage service panels — the nearest listing of all experiences. */
export const EXPERIENCES_INDEX_HREF = `${proposedRoutes.home}#experiences`;
export const EXPERIENCE_GALLERY_MAX = 6;

/** Draft previews stega-encode strings, so compare the cleaned value. */
export function isExperienceLayout(service: Pick<ServiceDetailContent, "pageLayout">): boolean {
  return stegaClean(service.pageLayout) === "experience";
}

function text(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function usableCta(cta: CtaContent | null | undefined): CtaContent | null {
  if (!cta) return null;
  const label = text(cta.label);
  const href = text(stegaClean(cta.href));
  if (!label || !href) return null;
  return { ...cta, label, href, style: stegaClean(cta.style) ?? null };
}

function hasMedia(media: MediaRefContent | null | undefined): media is MediaRefContent {
  return Boolean(resolveMediaRef(media)?.url);
}

/** Short page name for breadcrumbs; the hero heading may be a tagline rather than the service name. */
export function resolveBreadcrumbLabel(
  service: Pick<ServiceDetailContent, "breadcrumbLabel" | "heroHeading" | "title">,
): string {
  return text(service.breadcrumbLabel) ?? text(service.heroHeading) ?? service.title;
}

export function resolveExperienceHero(service: ServiceDetailContent) {
  const media = hasMedia(service.heroMedia) ? service.heroMedia : null;
  const heading = text(service.heroHeading) ?? service.title;
  return {
    eyebrow: text(service.eyebrow),
    heading,
    headingAccent: splitHeadingAccent(heading, service.heroHeadingAccent),
    breadcrumbLabel: resolveBreadcrumbLabel(service),
    description:
      text(service.heroDescription) ?? text(service.shortDescription) ?? text(service.summary),
    primaryCta: usableCta(service.cta) ?? {
      label: "Enquire Now",
      href: enquiryHrefForService(service.slug),
      style: "primary" as const,
    },
    secondaryCta: usableCta(service.secondaryCta),
    media,
    mobileMedia: hasMedia(service.heroMobileMedia) ? service.heroMobileMedia : null,
  };
}

export function resolveIntroMedia(service: ServiceDetailContent): MediaRefContent | null {
  for (const candidate of [service.introMedia, service.homepagePanelImage, service.heroMedia]) {
    if (hasMedia(candidate)) return candidate;
  }
  return null;
}

export type AccentParts = { before: string; accent: string; after: string };

/** Splits a heading around an accent phrase; null when the accent is absent or not found. */
export function splitHeadingAccent(
  heading: string,
  accent: string | null | undefined,
): AccentParts | null {
  const phrase = stegaClean(accent)?.trim();
  if (!phrase) return null;
  const plain = stegaClean(heading);
  const index = plain.indexOf(phrase);
  if (index === -1) return null;
  return {
    before: plain.slice(0, index),
    accent: phrase,
    after: plain.slice(index + phrase.length),
  };
}

function isGalleryItem(entry: unknown): entry is GalleryItemContent {
  return Boolean(
    entry &&
      typeof entry === "object" &&
      typeof (entry as GalleryItemContent)._id === "string" &&
      "approvalStatus" in (entry as object),
  );
}

function isApprovedWithImage(item: GalleryItemContent): boolean {
  return isPublicGalleryEligible({ ...item, approvalStatus: stegaClean(item.approvalStatus) });
}

function serviceMediaAsItem(
  entry: ServiceGalleryEntry,
  service: ServiceDetailContent,
  index: number,
): GalleryItemContent | null {
  if (!hasMedia(entry)) return null;
  return {
    _id: `${service._id}-media-${entry._key ?? index}`,
    title: service.title,
    altText: entry.sanityImage?.alt ?? null,
    media: entry,
    approvalStatus: "approved",
  };
}

/**
 * Curated gallery first (approved references and service-owned media), then approved items
 * whose related service is this service. Deduplicated, capped, never invented.
 */
export function resolveExperienceGallery(
  service: ServiceDetailContent,
  max = EXPERIENCE_GALLERY_MAX,
): GalleryItemContent[] {
  const result: GalleryItemContent[] = [];
  const seen = new Set<string>();

  const push = (item: GalleryItemContent | null) => {
    if (!item || seen.has(item._id) || result.length >= max) return;
    seen.add(item._id);
    result.push(item);
  };

  (service.gallery ?? []).forEach((entry, index) => {
    if (!entry) return;
    if (isGalleryItem(entry)) {
      if (isApprovedWithImage(entry)) push(entry);
      return;
    }
    push(serviceMediaAsItem(entry as ServiceGalleryEntry, service, index));
  });

  for (const item of service.relatedGallery ?? []) {
    if (item && isApprovedWithImage(item)) push(item);
  }

  return result;
}

export function resolveGalleryCta(service: ServiceDetailContent): CtaContent {
  return usableCta(service.galleryCta) ?? { label: "View Gallery", href: proposedRoutes.gallery };
}

export const EXPERIENCE_EQUIPMENT_MAX = 8;

/** Selected catalogue items in CMS order; missing (weak) references and unavailable items are dropped. */
export function resolveEquipmentShowcase(service: ServiceDetailContent) {
  const seen = new Set<string>();
  const items = (service.relatedEquipment ?? [])
    .filter((item): item is EquipmentCardContent => {
      if (!item?._id || !text(item.slug) || !text(item.title)) return false;
      if (stegaClean(item.availability) === "unavailable" || seen.has(item._id)) return false;
      seen.add(item._id);
      return true;
    })
    .slice(0, EXPERIENCE_EQUIPMENT_MAX);
  return {
    heading: text(service.equipmentHeading) ?? "Explore the equipment",
    description: text(service.equipmentDescription),
    items,
    cta: usableCta(service.equipmentCta) ?? {
      label: "Browse all equipment",
      href: proposedRoutes.equipment,
    },
  };
}

/** Other services the editor linked; never the current one, missing references skipped. */
export function resolveRelatedExperiences(service: ServiceDetailContent) {
  const seen = new Set<string>([service._id]);
  const items = (service.relatedServices ?? []).filter((item): item is ServiceCardContent => {
    if (!item?._id || !text(item.slug) || seen.has(item._id)) return false;
    if (stegaClean(item.slug) === stegaClean(service.slug)) return false;
    seen.add(item._id);
    return true;
  });
  return {
    heading: text(service.relatedHeading) ?? "Explore more experiences",
    items,
  };
}

export function resolveClosingCta(service: ServiceDetailContent) {
  return {
    heading: text(service.enquiryHeading) ?? `Ready to book ${service.title}?`,
    description:
      text(service.enquiryDescription) ??
      "Tell us about your event and we’ll tailor the perfect experience for you.",
    cta: usableCta(service.enquiryCta) ?? {
      label: "Get a quote",
      href: enquiryHrefForService(service.slug),
      style: "primary" as const,
    },
  };
}