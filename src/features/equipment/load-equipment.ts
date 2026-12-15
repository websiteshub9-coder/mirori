import { draftMode } from "next/headers";

import {
  getEquipment,
  getEquipmentBySlug,
  getEquipmentCataloguePage,
  getEquipmentCategories,
} from "@/sanity/lib/content";
import { isSanityConfigured } from "@/sanity/env";
import {
  devEquipmentCataloguePageFixture,
  devEquipmentCategoriesFixture,
  devEquipmentFixture,
  getDevEquipmentBySlug,
  shouldUseDevFixtures,
} from "@/sanity/fixtures/development";
import { sanityFetch } from "@/sanity/client";
import { contentTags, equipmentSlugsQuery } from "@/sanity/queries";
import type {
  EquipmentCardContent,
  EquipmentCataloguePageContent,
  EquipmentCategorySummary,
  EquipmentDetailContent,
} from "@/types/content";

export type EquipmentCatalogueData = {
  page: EquipmentCataloguePageContent;
  items: EquipmentCardContent[];
  categories: EquipmentCategorySummary[];
  usingFixtures: boolean;
};

export type EquipmentDetailData = {
  item: EquipmentDetailContent;
  usingFixtures: boolean;
};

async function resolvePreview(): Promise<boolean> {
  try {
    return (await draftMode()).isEnabled;
  } catch {
    return false;
  }
}

export async function loadEquipmentCatalogueData(): Promise<EquipmentCatalogueData> {
  const preview = await resolvePreview();
  const usingFixtures = shouldUseDevFixtures();

  const [page, items, categories] = await Promise.all([
    getEquipmentCataloguePage({ preview }),
    getEquipment({ preview }),
    getEquipmentCategories({ preview }),
  ]);

  const sanityPresent = Boolean(
    page || (items && items.length > 0) || (categories && categories.length > 0),
  );

  return {
    page: page ?? (usingFixtures ? devEquipmentCataloguePageFixture : {
      heading: "Equipment & Supplies",
      introduction: "Browse equipment Mirori can source or supply for your event.",
      cta: {
        label: "Enquire about equipment",
        href: "/contact/",
        style: "primary",
      },
    }),
    items: items?.length ? items : usingFixtures ? devEquipmentFixture : [],
    categories: categories?.length
      ? categories
      : usingFixtures
        ? devEquipmentCategoriesFixture
        : [],
    usingFixtures: usingFixtures && !sanityPresent && !isSanityConfigured(),
  };
}

export async function loadEquipmentDetailData(
  slug: string,
): Promise<EquipmentDetailData | null> {
  const preview = await resolvePreview();
  const usingFixtures = shouldUseDevFixtures();

  let item = (await getEquipmentBySlug(slug, { preview })) as EquipmentDetailContent | null;

  if (!item && usingFixtures) {
    item = getDevEquipmentBySlug(slug);
  }

  if (!item) return null;

  // Never relate an item to itself.
  if (item.relatedEquipment?.length) {
    item = {
      ...item,
      relatedEquipment: item.relatedEquipment.filter((related) => related.slug !== item!.slug),
    };
  }

  return {
    item,
    usingFixtures: usingFixtures && !isSanityConfigured(),
  };
}

export async function listEquipmentSlugsForStaticParams(): Promise<string[]> {
  if (shouldUseDevFixtures() || !isSanityConfigured()) {
    return devEquipmentFixture.map((item) => item.slug);
  }

  const rows = await sanityFetch<Array<{ slug: string }>>({
    query: equipmentSlugsQuery,
    tags: [contentTags.equipment],
  });

  const slugs = (rows ?? []).map((row) => row.slug).filter(Boolean);
  // Cache Components require at least one static param at build time.
  return slugs.length > 0 ? slugs : ["__pending__"];
}
