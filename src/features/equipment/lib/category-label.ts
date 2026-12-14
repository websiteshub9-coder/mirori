import type { EquipmentCardContent } from "@/types/content";

/** Prefer resolved category title; fall back to legacy string key. */
export function equipmentCategoryLabel(
  item: Pick<EquipmentCardContent, "category" | "categoryKey">,
): string | null {
  const title = item.category?.title?.trim();
  if (title) return title;
  const key = item.categoryKey?.trim();
  return key || null;
}

export function equipmentCategorySlug(
  item: Pick<EquipmentCardContent, "category" | "categoryKey">,
): string | null {
  const slug = item.category?.slug?.trim();
  if (slug) return slug;
  const key = item.categoryKey?.trim();
  return key || null;
}
