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

export function matchesGallerySearch(item: GalleryItemContent, query: string): boolean {
  const q = normalize(query);
  if (!q) return true;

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

  return haystack.includes(q);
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

/** True when an item has a resolvable image (or video poster) suitable for homepage Polaroids. */
export function hasUsableGalleryImage(item: GalleryItemContent): boolean {
  const media = galleryDisplayMedia(item);
  if (!media) return false;
  if (media.source === "r2") {
    return Boolean(media.r2?.publicUrl?.trim());
  }
  if (media.source === "sanity") {
    return Boolean(media.sanityImage?.asset?.url);
  }
  return false;
}

/**
 * Approved items with usable media, preferring featured first then filling from the rest.
 * Deduplicates by `_id` and preserves relative order within each group.
 */
export function selectHomepageGalleryPool(
  items: GalleryItemContent[],
  limit: number,
): GalleryItemContent[] {
  const usable = items.filter(
    (item) => item.approvalStatus !== "rejected" && hasUsableGalleryImage(item),
  );
  const approved = usable.filter((item) => item.approvalStatus === "approved" || !item.approvalStatus);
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

export function isGalleryVideo(item: GalleryItemContent): boolean {
  return item.media?.r2?.mediaType === "video";
}

export function galleryAltText(item: GalleryItemContent): string {
  return (
    item.altText?.trim() ||
    item.media?.r2?.altText?.trim() ||
    item.title?.trim() ||
    item.caption?.trim() ||
    "Gallery image"
  );
}
