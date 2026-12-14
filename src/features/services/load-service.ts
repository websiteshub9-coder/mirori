import { draftMode } from "next/headers";

import { getServiceBySlug, getServices } from "@/sanity/lib/content";
import { isSanityConfigured } from "@/sanity/env";
import {
  getDevServiceBySlug,
  shouldUseDevFixtures,
  devServicesFixture,
} from "@/sanity/fixtures/development";
import { sanityFetch } from "@/sanity/client";
import { contentTags, serviceSlugsQuery } from "@/sanity/queries";
import { CANONICAL_SERVICE_SLUGS } from "@/features/services/lib/service-slugs";
import type { ServiceCardContent, ServiceDetailContent } from "@/types/content";

export type ServicePageData = {
  service: ServiceDetailContent;
  relatedServices: ServiceCardContent[];
  usingFixtures: boolean;
};

async function resolvePreview(): Promise<boolean> {
  try {
    return (await draftMode()).isEnabled;
  } catch {
    return false;
  }
}

export async function loadServicePageData(
  slug: string,
): Promise<ServicePageData | null> {
  const preview = await resolvePreview();
  const usingFixtures = shouldUseDevFixtures();

  let service = (await getServiceBySlug(slug, { preview })) as ServiceDetailContent | null;

  if (!service && usingFixtures) {
    service = getDevServiceBySlug(slug);
  }

  if (!service) return null;

  let relatedServices =
    (await getServices({ preview }))?.filter((item) => item.slug !== slug) ?? [];

  if (relatedServices.length === 0 && usingFixtures) {
    relatedServices = devServicesFixture.filter((item) => item.slug !== slug);
  }

  return {
    service,
    relatedServices,
    usingFixtures: usingFixtures && !isSanityConfigured(),
  };
}

export async function listServiceSlugsForStaticParams(): Promise<string[]> {
  if (shouldUseDevFixtures() || !isSanityConfigured()) {
    return [...CANONICAL_SERVICE_SLUGS];
  }

  const rows = await sanityFetch<Array<{ slug: string }>>({
    query: serviceSlugsQuery,
    tags: [contentTags.services],
  });

  const slugs = (rows ?? []).map((row) => row.slug).filter(Boolean);
  return slugs.length > 0 ? slugs : [...CANONICAL_SERVICE_SLUGS];
}
