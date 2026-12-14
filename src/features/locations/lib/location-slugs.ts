import { proposedRoutes } from "@/config/routes";

/** Canonical location landing pages for Mirori service areas. */
export const CANONICAL_LOCATION_SLUGS = ["london", "manchester", "uk-wide"] as const;

export type CanonicalLocationSlug = (typeof CANONICAL_LOCATION_SLUGS)[number];

export function isCanonicalLocationSlug(slug: string): slug is CanonicalLocationSlug {
  return (CANONICAL_LOCATION_SLUGS as readonly string[]).includes(slug);
}

export function locationPathFromSlug(slug: string): string {
  return `/locations/${slug}/`;
}

export const canonicalLocationPaths: Record<CanonicalLocationSlug, string> = {
  london: proposedRoutes.locations.london,
  manchester: proposedRoutes.locations.manchester,
  "uk-wide": proposedRoutes.locations.ukWide,
};