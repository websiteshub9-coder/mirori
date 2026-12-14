import { proposedRoutes } from "@/config/routes";

const EXPERIENCE_SLUG_PATHS: Record<string, string> = {
  "360-photo-booth-hire": proposedRoutes.experiences.photoBooth360,
  "ai-photo-booth-hire": proposedRoutes.experiences.aiPhotoBooth,
  "wedding-event-photography": proposedRoutes.experiences.weddingPhotoVideo,
  "wedding-event-photo-video": proposedRoutes.experiences.weddingPhotoVideo,
  "event-equipment-supplies": proposedRoutes.experiences.eventEquipment,
};

/**
 * Map a Sanity service slug to a public experience URL.
 * Unknown slugs fall back to `/experiences/{slug}/`.
 */
export function servicePathFromSlug(slug: string | null | undefined): string {
  if (!slug?.trim()) return proposedRoutes.experiences.photoBooth360;
  const normalized = slug.trim().replace(/^\/+|\/+$/g, "");
  return EXPERIENCE_SLUG_PATHS[normalized] ?? `/experiences/${normalized}/`;
}

export function equipmentPathFromSlug(slug: string | null | undefined): string {
  if (!slug?.trim()) return proposedRoutes.equipment;
  return `${proposedRoutes.equipment}${slug.trim()}/`;
}
