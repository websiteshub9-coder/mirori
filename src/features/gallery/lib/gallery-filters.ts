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
