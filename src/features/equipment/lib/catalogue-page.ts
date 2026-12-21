import { stegaClean } from "next-sanity";

import { proposedRoutes } from "@/config/routes";
import { cleanText, usableCta } from "@/lib/content/cta";
import { splitHeadingAccent } from "@/lib/content/heading-accent";
import type {
  CtaContent,
  EquipmentCardContent,
  EquipmentCataloguePageContent,
  EquipmentCategorySummary,
  FeatureItemContent,
} from "@/types/content";

import { equipmentCategorySlug } from "./category-label";

export const EQUIPMENT_CATALOGUE_ANCHOR_ID = "catalogue";

export const EQUIPMENT_DEFAULT_CTA: CtaContent = {
  label: "Enquire about equipment",
  href: proposedRoutes.contact,
  style: "primary",
};

export type EquipmentCategoryWithCount = EquipmentCategorySummary & { count: number };

/**
 * Draft previews stega-encode strings. Values used for filtering, links and comparisons are
 * cleaned; display strings keep their encoding so visual editing still works.
 */
export function normalizeEquipmentItem<T extends EquipmentCardContent>(item: T): T {
  return {
    ...item,
    slug: stegaClean(item.slug),
    categoryKey: stegaClean(item.categoryKey) ?? null,
    availability: stegaClean(item.availability) ?? null,
    category: item.category ? { ...item.category, slug: stegaClean(item.category.slug) } : item.category,
  };
}

export function normalizeEquipmentCategory(category: EquipmentCategorySummary): EquipmentCategorySummary {
  return { ...category, slug: stegaClean(category.slug) };
}

export function resolveCatalogueHero(page: EquipmentCataloguePageContent) {
  const heading = cleanText(page.heading) ?? "Equipment & Supplies";
  return {
    eyebrow: cleanText(page.eyebrow),
    heading,
    headingAccent: splitHeadingAccent(heading, page.headingAccent),
    description: cleanText(page.introduction),
    primaryCta: usableCta(page.cta) ?? EQUIPMENT_DEFAULT_CTA,
    secondaryCta: usableCta(page.secondaryCta),
    media: page.heroMedia ?? null,
  };
}

export function resolveCatalogueHighlights(
  page: EquipmentCataloguePageContent,
): { heading: string; items: FeatureItemContent[] } | null {
  const items = (page.highlights ?? []).filter((item) => cleanText(item?.title));
  if (items.length === 0) return null;
  return { heading: cleanText(page.highlightsHeading) ?? "Why hire through Mirori", items };
}

export function resolveCatalogueCopy(page: EquipmentCataloguePageContent) {
  return {
    eyebrow: cleanText(page.catalogueEyebrow),
    heading: cleanText(page.catalogueHeading) ?? "Browse the catalogue",
    description: cleanText(page.catalogueDescription),
    searchPlaceholder: cleanText(page.searchPlaceholder) ?? "Search by name or category",
    emptyStateMessage:
      cleanText(page.emptyStateMessage) ??
      "Nothing matches that search. Try another word, or show every item.",
  };
}

export function resolveCatalogueClosing(page: EquipmentCataloguePageContent) {
  const heading = cleanText(page.closingHeading);
  if (!heading) return null;
  return {
    heading,
    description: cleanText(page.closingDescription),
    cta: usableCta(page.closingCta) ?? usableCta(page.cta) ?? EQUIPMENT_DEFAULT_CTA,
  };
}

/** Visible categories that contain at least one item, with counts, de-duplicated by slug. */
export function equipmentCategoriesWithCounts(
  categories: EquipmentCategorySummary[],
  items: EquipmentCardContent[],
): EquipmentCategoryWithCount[] {
  const counts = new Map<string, number>();
  for (const item of items) {
    const slug = equipmentCategorySlug(item);
    if (slug) counts.set(slug, (counts.get(slug) ?? 0) + 1);
  }
  const seen = new Set<string>();
  const result: EquipmentCategoryWithCount[] = [];
  for (const category of categories) {
    if (!category?.slug || category.visible === false || seen.has(category.slug)) continue;
    const count = counts.get(category.slug) ?? 0;
    if (count === 0) continue;
    seen.add(category.slug);
    result.push({ ...category, count });
  }
  return result;
}
