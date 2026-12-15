import { draftMode } from "next/headers";

import { getLocationBySlug } from "@/sanity/lib/content";
import { isSanityConfigured } from "@/sanity/env";
import { sanityFetch } from "@/sanity/client";
import { contentTags, locationSlugsQuery } from "@/sanity/queries";
import {
  CANONICAL_LOCATION_SLUGS,
  isCanonicalLocationSlug,
} from "@/features/locations/lib/location-slugs";
import {
  getDevLocationBySlug,
  shouldUseDevFixtures,
} from "@/sanity/fixtures/development";
import type { LocationPageContent } from "@/types/content";

export type LocationPageData = {
  location: LocationPageContent;
  usingFixtures: boolean;
};

async function resolvePreview(): Promise<boolean> {
  try {
    return (await draftMode()).isEnabled;
  } catch {
    return false;
  }
}

export async function loadLocationPageData(
  slug: string,
): Promise<LocationPageData | null> {
  if (!isCanonicalLocationSlug(slug)) {
    return null;
  }

  const preview = await resolvePreview();
  const usingFixtures = shouldUseDevFixtures();

  let location = await getLocationBySlug(slug, { preview });

  if (!location && usingFixtures) {
    location = getDevLocationBySlug(slug);
  }

  if (!location) return null;

  return {
    location,
    usingFixtures: usingFixtures && !isSanityConfigured(),
  };
}

export async function listLocationSlugsForStaticParams(): Promise<string[]> {
  if (shouldUseDevFixtures() || !isSanityConfigured()) {
    return [...CANONICAL_LOCATION_SLUGS];
  }

  const rows = await sanityFetch<Array<{ slug: string }>>({
    query: locationSlugsQuery,
    tags: [contentTags.locations],
  });

  const slugs = (rows ?? []).map((row) => row.slug).filter(Boolean);
  // Cache Components require at least one static param at build time.
  return slugs.length > 0 ? slugs : [...CANONICAL_LOCATION_SLUGS];
}