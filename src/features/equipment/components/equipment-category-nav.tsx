"use client";

import { FilterChips } from "@/components/ui/filter-chips";
import type { EquipmentCategorySummary } from "@/types/content";

type Props = {
  categories: Array<EquipmentCategorySummary & { count?: number }>;
  selectedSlug: string | null;
  onSelect: (slug: string | null) => void;
  /** Total items, shown on the “All items” filter. */
  totalCount?: number;
};

export function EquipmentCategoryNavigation({ categories, selectedSlug, onSelect, totalCount }: Props) {
  if (categories.length === 0) return null;

  return (
    <FilterChips
      label="Filter equipment by category"
      countNoun="items"
      selected={selectedSlug}
      onSelect={onSelect}
      options={[
        { value: null, label: "All items", count: totalCount },
        ...categories.map((category) => ({
          value: category.slug,
          label: category.title,
          count: category.count,
        })),
      ]}
    />
  );
}
