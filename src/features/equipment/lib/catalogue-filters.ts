import { resolvePriceLabel } from "@/sanity/lib/media";
import type { EquipmentCardContent } from "@/types/content";

import { equipmentCategoryLabel, equipmentCategorySlug } from "./category-label";

export type EquipmentSortOption =
  | "featured"
  | "name-asc"
  | "name-desc"
  | "price-asc";

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

export function matchesEquipmentSearch(
  item: EquipmentCardContent,
  query: string,
): boolean {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;

  const haystack = [
    item.title,
    item.shortDescription,
    item.summary,
    equipmentCategoryLabel(item),
    item.subcategory,
  ]
    .filter(Boolean)
    .map((part) => normalize(String(part)))
    .join(" ");

  return terms.every((term) => haystack.includes(term));
}

export function filterEquipmentByCategory(
  items: EquipmentCardContent[],
  categorySlug: string | null,
): EquipmentCardContent[] {
  if (!categorySlug) return items;
  return items.filter((item) => equipmentCategorySlug(item) === categorySlug);
}

/**
 * Numeric price for sorting only when a comparable fixed price exists.
 * POA / missing / label-only items are excluded from numeric price sort.
 */
export function comparableFixedPrice(item: EquipmentCardContent): number | null {
  const pricing = item.pricing;
  if (!pricing || pricing.priceOnRequest) return null;
  if (typeof pricing.price === "number" && Number.isFinite(pricing.price)) {
    return pricing.price;
  }
  return null;
}

export function sortEquipment(
  items: EquipmentCardContent[],
  sort: EquipmentSortOption,
): EquipmentCardContent[] {
  const copy = [...items];

  switch (sort) {
    case "name-asc":
      return copy.sort((a, b) => a.title.localeCompare(b.title));
    case "name-desc":
      return copy.sort((a, b) => b.title.localeCompare(a.title));
    case "price-asc": {
      const withPrice = copy.filter((item) => comparableFixedPrice(item) !== null);
      const withoutPrice = copy.filter((item) => comparableFixedPrice(item) === null);
      withPrice.sort(
        (a, b) => (comparableFixedPrice(a) ?? 0) - (comparableFixedPrice(b) ?? 0),
      );
      // Non-comparable items follow fixed-price items, preserving relative order.
      return [...withPrice, ...withoutPrice];
    }
    case "featured":
    default:
      return copy.sort((a, b) => {
        const featuredDelta = Number(Boolean(b.featured)) - Number(Boolean(a.featured));
        if (featuredDelta !== 0) return featuredDelta;
        const orderA = a.sortOrder ?? Number.MAX_SAFE_INTEGER;
        const orderB = b.sortOrder ?? Number.MAX_SAFE_INTEGER;
        if (orderA !== orderB) return orderA - orderB;
        return a.title.localeCompare(b.title);
      });
  }
}

export function filterAndSortEquipment({
  items,
  categorySlug,
  search,
  sort,
}: {
  items: EquipmentCardContent[];
  categorySlug: string | null;
  search: string;
  sort: EquipmentSortOption;
}): EquipmentCardContent[] {
  const byCategory = filterEquipmentByCategory(items, categorySlug);
  const bySearch = byCategory.filter((item) => matchesEquipmentSearch(item, search));
  return sortEquipment(bySearch, sort);
}

export type EquipmentPriceParts = {
  /** “£85”, “From £85” or “Price on request”. */
  amount: string;
  /** “per day”; never shown next to “Price on request”. */
  unit: string | null;
  onRequest: boolean;
};

/** What a card or item page shows. Items without a price are always “Price on request”. */
export function equipmentPriceParts(
  item: Pick<EquipmentCardContent, "pricing" | "unit">,
): EquipmentPriceParts {
  const amount = resolvePriceLabel(item.pricing) ?? "Price on request";
  const onRequest = /^price on request/i.test(amount);
  return { amount, unit: onRequest ? null : item.unit?.trim() || null, onRequest };
}

/** The same price as one line of text, for the Studio list. */
export function equipmentPriceText(item: Pick<EquipmentCardContent, "pricing" | "unit">): string {
  const { amount, unit } = equipmentPriceParts(item);
  return unit ? `${amount} ${unit}` : amount;
}
