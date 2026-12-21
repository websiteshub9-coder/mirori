import { stegaClean } from "next-sanity";

import { proposedRoutes } from "@/config/routes";
import { cleanText, usableCta } from "@/lib/content/cta";
import { splitHeadingAccent } from "@/lib/content/heading-accent";
import { resolveMediaRef } from "@/sanity/lib/media";
import type {
  CtaContent,
  GalleryCategorySummary,
  GalleryItemContent,
  GalleryPageContent,
  MediaRefContent,
} from "@/types/content";

import { galleryDisplayMedia } from "./gallery-filters";

/** In-page target for "Browse the collection" links. */
export const GALLERY_COLLECTION_ANCHOR_ID = "collection";
export const GALLERY_FEATURED_MAX = 3;

export const GALLERY_DEFAULT_PRIMARY_CTA: CtaContent = {
  label: "Enquire About Your Event",
  href: proposedRoutes.contact,
  style: "primary",
};

function hasImage(media: MediaRefContent | null | undefined): media is MediaRefContent {
  const resolved = resolveMediaRef(media);
  return Boolean(resolved?.url && resolved.mediaType !== "video");
}

/**
 * Draft previews stega-encode strings. Values used for comparisons (slugs, status, shape)
 * are cleaned once on the server so client filtering compares plain values.
 */
export function normalizeGalleryItem(item: GalleryItemContent): GalleryItemContent {
  return {
    ...item,
    slug: stegaClean(item.slug) ?? null,
    approvalStatus: stegaClean(item.approvalStatus) ?? null,
    cardShape: stegaClean(item.cardShape) ?? null,
    category: item.category
      ? { ...item.category, slug: stegaClean(item.category.slug) }
      : item.category,
    relatedService: item.relatedService
      ? { ...item.relatedService, slug: stegaClean(item.relatedService.slug) }
      : item.relatedService,
  };
}

export function normalizeGalleryCategory(category: GalleryCategorySummary): GalleryCategorySummary {
  return { ...category, slug: stegaClean(category.slug) };
}

/** Approved, with an image (or a video with a poster or playable source). */
export function isDisplayableGalleryItem(item: GalleryItemContent | null | undefined): item is GalleryItemContent {
  if (!item?._id) return false;
  if (stegaClean(item.approvalStatus) !== "approved") return false;
  return Boolean(resolveMediaRef(galleryDisplayMedia(item))?.url);
}

export function resolveGalleryHero(page: GalleryPageContent) {
  const heading = cleanText(page.heading) ?? "Gallery";
  const media = hasImage(page.heroMedia) ? page.heroMedia : null;
  return {
    eyebrow: cleanText(page.eyebrow),
    heading,
    headingAccent: splitHeadingAccent(heading, page.headingAccent),
    description: cleanText(page.introduction),
    primaryCta: usableCta(page.cta) ?? GALLERY_DEFAULT_PRIMARY_CTA,
    secondaryCta: usableCta(page.secondaryCta),
    media,
    mobileMedia: media && hasImage(page.heroMobileMedia) ? page.heroMobileMedia : null,
  };
}

export function resolveGalleryIntro(page: GalleryPageContent) {
  const heading = cleanText(page.introHeading);
  if (!heading) return null;
  return {
    eyebrow: cleanText(page.introEyebrow),
    heading,
    headingAccent: splitHeadingAccent(heading, page.introHeadingAccent),
    description: cleanText(page.introDescription),
  };
}

export function resolveFeaturedCollection(page: GalleryPageContent) {
  if (page.featuredEnabled === false) return null;
  const seen = new Set<string>();
  const items: GalleryItemContent[] = [];
  for (const candidate of page.featuredItems ?? []) {
    if (!isDisplayableGalleryItem(candidate) || seen.has(candidate._id)) continue;
    seen.add(candidate._id);
    items.push(normalizeGalleryItem(candidate));
    if (items.length === GALLERY_FEATURED_MAX) break;
  }
  if (items.length === 0) return null;
  return {
    eyebrow: cleanText(page.featuredEyebrow),
    heading: cleanText(page.featuredHeading) ?? "Featured moments",
    description: cleanText(page.featuredDescription),
    cta: usableCta(page.featuredCta),
    items,
  };
}

export function resolveCollectionCopy(page: GalleryPageContent) {
  return {
    eyebrow: cleanText(page.collectionEyebrow),
    heading: cleanText(page.collectionHeading) ?? "Browse the collection",
    description: cleanText(page.collectionDescription),
    searchPlaceholder: cleanText(page.searchPlaceholder) ?? "Search weddings, booths, parties…",
    emptyStateMessage:
      cleanText(page.emptyStateMessage) ??
      "No photographs match your search. Try another word or show all categories.",
    showResultCount: page.showResultCount !== false,
    showCategoryCounts: page.showCategoryCounts !== false,
  };
}

export type GalleryCollectionCopy = ReturnType<typeof resolveCollectionCopy>;

export function resolveGalleryClosing(page: GalleryPageContent) {
  const heading = cleanText(page.closingHeading);
  if (!heading) return null;
  return {
    heading,
    description: cleanText(page.closingDescription),
    cta: usableCta(page.closingCta) ?? usableCta(page.cta) ?? GALLERY_DEFAULT_PRIMARY_CTA,
  };
}

/**
 * Photos already shown higher on the page (hero, featured collection) move to the end of the
 * main grid, so the same images are not repeated directly below. Membership is unchanged.
 */
export function orderCollectionItems(
  items: GalleryItemContent[],
  featuredIds: ReadonlySet<string>,
): GalleryItemContent[] {
  if (featuredIds.size === 0) return items;
  return [
    ...items.filter((item) => !featuredIds.has(item._id)),
    ...items.filter((item) => featuredIds.has(item._id)),
  ];
}
/** Visible categories that have at least one displayable photo, with counts. */
export function categoriesWithCounts(
  categories: GalleryCategorySummary[],
  items: GalleryItemContent[],
): Array<GalleryCategorySummary & { count: number }> {
  const counts = new Map<string, number>();
  for (const item of items) {
    const slug = item.category?.slug;
    if (slug) counts.set(slug, (counts.get(slug) ?? 0) + 1);
  }
  const seen = new Set<string>();
  return categories
    .filter((category) => {
      if (!category.slug || seen.has(category.slug) || !counts.has(category.slug)) return false;
      seen.add(category.slug);
      return true;
    })
    .map((category) => ({ ...category, count: counts.get(category.slug) ?? 0 }));
}
