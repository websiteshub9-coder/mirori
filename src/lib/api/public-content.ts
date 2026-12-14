import {
  devEquipmentFixture,
  devFaqsFixture,
  devLocationPagesFixture,
  devServicesFixture,
  shouldUseDevFixtures,
} from "@/sanity/fixtures/development";
import { isSanityConfigured } from "@/sanity/env";
import {
  getEquipment,
  getFaqs,
  getLocationPages,
  getServices,
} from "@/sanity/lib/content";
import type {
  EquipmentCardContent,
  FaqContent,
  LocationPageContent,
  ServiceCardContent,
} from "@/types/content";

/**
 * Published public content for JSON APIs.
 * Prefer Sanity; in explicit local fixture mode, fall back to development fixtures.
 */
export async function loadPublicServices(): Promise<ServiceCardContent[]> {
  const fromCms = (await getServices({ preview: false })) ?? [];
  if (fromCms.length > 0) return fromCms;
  if (shouldUseDevFixtures()) return devServicesFixture;
  return [];
}

export async function loadPublicEquipment(): Promise<EquipmentCardContent[]> {
  const fromCms = (await getEquipment({ preview: false })) ?? [];
  if (fromCms.length > 0) return fromCms;
  if (shouldUseDevFixtures()) return devEquipmentFixture;
  return [];
}

export async function loadPublicFaqs(): Promise<FaqContent[]> {
  const fromCms = (await getFaqs({ preview: false })) ?? [];
  if (fromCms.length > 0) return fromCms;
  if (shouldUseDevFixtures()) return devFaqsFixture;
  return [];
}

export async function loadPublicServiceAreas(): Promise<LocationPageContent[]> {
  const fromCms = (await getLocationPages({ preview: false })) ?? [];
  if (fromCms.length > 0) return fromCms;
  if (shouldUseDevFixtures()) return devLocationPagesFixture;
  return [];
}

export function isPublicContentUnavailable(): boolean {
  return (
    process.env.NODE_ENV === "production" &&
    !isSanityConfigured() &&
    !shouldUseDevFixtures()
  );
}
