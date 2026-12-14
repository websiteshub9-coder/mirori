import { proposedRoutes } from "@/config/routes";

/** Canonical experience slugs for the four Mirori service pages. */
export const CANONICAL_SERVICE_SLUGS = [
  "360-photo-booth-hire",
  "ai-photo-booth-hire",
  "wedding-event-photography",
  "event-equipment-supplies",
] as const;

export type CanonicalServiceSlug = (typeof CANONICAL_SERVICE_SLUGS)[number];

export function isCanonicalServiceSlug(slug: string): slug is CanonicalServiceSlug {
  return (CANONICAL_SERVICE_SLUGS as readonly string[]).includes(slug);
}

export function enquiryHrefForService(slug: string): string {
  const params = new URLSearchParams({ service: slug });
  return `${proposedRoutes.contact}?${params.toString()}`;
}
