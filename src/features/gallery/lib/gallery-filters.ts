import { resolveMediaRef } from "@/sanity/lib/media";
import type { GalleryItemContent } from "@/types/content";

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

export function galleryCategorySlug(item: GalleryItemContent): string | null {
  return item.category?.slug?.trim() || null;
}

export function galleryCategoryLabel(item: GalleryItemContent): string | null {
  return item.category?.title?.trim() || null;
}

/** Every word of the query must appear somewhere in the item's text, in any order. */
export function matchesGallerySearch(item: GalleryItemContent, query: string): boolean {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;

  const haystack = [
    item.title,
    item.description,
    item.caption,
    item.altText,
    item.eventType,
    item.locationLabel,
    galleryCategoryLabel(item),
    item.relatedService?.title,
  ]
    .filter(Boolean)
    .map((part) => normalize(String(part)))
    .join(" ");

  return terms.every((term) => haystack.includes(term));
}

export function filterGalleryByCategory(
  items: GalleryItemContent[],
  categorySlug: string | null,
): GalleryItemContent[] {
  if (!categorySlug) return items;
  return items.filter((item) => galleryCategorySlug(item) === categorySlug);
}

export function filterGalleryItems({
  items,
  categorySlug,
  search,
}: {
  items: GalleryItemContent[];
  categorySlug: string | null;
  search: string;
}): GalleryItemContent[] {
  return filterGalleryByCategory(items, categorySlug).filter((item) =>
    matchesGallerySearch(item, search),
  );
}

/** Prefer poster for video; otherwise main media. */
export function galleryDisplayMedia(item: GalleryItemContent) {
  const mediaType = item.media?.r2?.mediaType;
  if (mediaType === "video" && item.posterImage) return item.posterImage;
  return item.media ?? null;
}

/**
 * True when an item has a resolvable public image (or video poster).
 * Uses the shared media resolver so Sanity uploads without R2 metadata count as usable.
 */
export function hasUsableGalleryImage(item: GalleryItemContent): boolean {
  return Boolean(resolveMediaRef(galleryDisplayMedia(item))?.url);
}

/** Published + approved + usable media — matches the public Gallery page eligibility. */
export function isPublicGalleryEligible(item: GalleryItemContent): boolean {
  return item.approvalStatus === "approved" && hasUsableGalleryImage(item);
}

/**
 * Approved items with usable media, preferring featured first then filling from the rest.
 * Deduplicates by `_id` and preserves relative order within each group.
 */
export function selectHomepageGalleryPool(
  items: GalleryItemContent[],
  limit: number,
): GalleryItemContent[] {
  const approved = items.filter(isPublicGalleryEligible);
  const featured = approved.filter((item) => item.featured === true);
  const rest = approved.filter((item) => item.featured !== true);
  const merged: GalleryItemContent[] = [];
  const seen = new Set<string>();
  for (const item of [...featured, ...rest]) {
    if (seen.has(item._id)) continue;
    seen.add(item._id);
    merged.push(item);
    if (merged.length >= limit) break;
  }
  return merged;
}

/**
 * Homepage collage pool:
 * - Manual Studio references first (order preserved)
 * - Remaining slots filled from the automatic approved pool
 * - Deduped by `_id`, capped at `limit`
 */
export function mergeManualAndAutomaticGalleryPool(
  manualItems: GalleryItemContent[],
  automaticItems: GalleryItemContent[],
  limit: number,
): GalleryItemContent[] {
  const cappedLimit = Math.max(0, limit);
  if (cappedLimit === 0) return [];

  const merged: GalleryItemContent[] = [];
  const seen = new Set<string>();

  for (const item of manualItems) {
    if (!isPublicGalleryEligible(item)) continue;
    if (seen.has(item._id)) continue;
    seen.add(item._id);
    merged.push(item);
    if (merged.length >= cappedLimit) return merged;
  }

  for (const item of automaticItems) {
    if (!isPublicGalleryEligible(item)) continue;
    if (seen.has(item._id)) continue;
    seen.add(item._id);
    merged.push(item);
    if (merged.length >= cappedLimit) break;
  }

  return merged;
}

export function isGalleryVideo(item: GalleryItemContent): boolean {
  return item.media?.r2?.mediaType === "video";
}

export function galleryAltText(item: GalleryItemContent): string {
  return (
    item.altText?.trim() ||
    item.media?.r2?.altText?.trim() ||
    item.media?.sanityImage?.alt?.trim() ||
    item.posterImage?.r2?.altText?.trim() ||
    item.posterImage?.sanityImage?.alt?.trim() ||
    item.title?.trim() ||
    item.caption?.trim() ||
    "Gallery image"
  );
}
