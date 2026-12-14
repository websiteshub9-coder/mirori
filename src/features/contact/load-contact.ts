import { draftMode } from "next/headers";

import {
  getContactPage,
  getEquipmentBySlug,
  getServices,
  getSiteSettings,
} from "@/sanity/lib/content";
import { isSanityConfigured } from "@/sanity/env";
import {
  devContactPageFixture,
  devServicesFixture,
  devSiteSettingsFixture,
  getDevEquipmentBySlug,
  shouldUseDevFixtures,
} from "@/sanity/fixtures/development";
import type {
  ContactPageContent,
  ServiceCardContent,
  SiteSettingsContent,
} from "@/types/content";

export type ContactPageData = {
  page: ContactPageContent;
  siteSettings: SiteSettingsContent | null;
  services: ServiceCardContent[];
  usingFixtures: boolean;
};

export type ContactEquipmentRef = {
  title: string;
  slug: string;
};

async function resolvePreview(): Promise<boolean> {
  try {
    return (await draftMode()).isEnabled;
  } catch {
    return false;
  }
}

const emptyContactFallback: ContactPageContent = {
  title: "Contact",
  introduction: "Use the form to enquire about Mirori experiences and event equipment.",
  formHeading: "Request a quote",
  useSiteContactDetails: true,
};

export async function loadContactPageData(): Promise<ContactPageData> {
  const preview = await resolvePreview();
  const usingFixtures = shouldUseDevFixtures();

  const [page, siteSettings, services] = await Promise.all([
    getContactPage({ preview }),
    getSiteSettings({ preview }),
    getServices({ preview }),
  ]);

  const sanityPresent = Boolean(page || siteSettings || (services && services.length > 0));

  return {
    page: page ?? (usingFixtures ? devContactPageFixture : emptyContactFallback),
    siteSettings:
      siteSettings ?? (usingFixtures ? devSiteSettingsFixture : null),
    services: services?.length ? services : usingFixtures ? devServicesFixture : [],
    usingFixtures: usingFixtures && !sanityPresent && !isSanityConfigured(),
  };
}

export async function loadContactEquipmentRef(
  slug: string,
): Promise<ContactEquipmentRef | null> {
  const trimmed = slug.trim();
  if (!trimmed) return null;

  const preview = await resolvePreview();
  const usingFixtures = shouldUseDevFixtures();

  const fromSanity = await getEquipmentBySlug(trimmed, { preview });
  if (fromSanity?.title) {
    return { title: fromSanity.title, slug: fromSanity.slug };
  }

  if (usingFixtures) {
    const fixture = getDevEquipmentBySlug(trimmed);
    if (fixture) {
      return { title: fixture.title, slug: fixture.slug };
    }
  }

  return null;
}