"use client";

import { FilterChips } from "@/components/ui/filter-chips";
import type { GalleryCategorySummary } from "@/types/content";

type Category = GalleryCategorySummary & { count?: number };

type Props = {
  categories: Category[];
  selectedSlug: string | null;
  onSelect: (slug: string | null) => void;
  /** Total photos, shown on the “All” filter when counts are enabled. */
  totalCount?: number;
  showCounts?: boolean;
};

export function GalleryCategoryNavigation({
  categories,
  selectedSlug,
  onSelect,
  totalCount,
  showCounts = false,
}: Props) {
  if (categories.length === 0) return null;

  return (
    <FilterChips
      label="Filter photos by category"
      countNoun="photos"
      selected={selectedSlug}
      onSelect={onSelect}
      options={[
        { value: null, label: "All", count: showCounts ? totalCount : undefined },
        ...categories.map((category) => ({
          value: category.slug,
          label: category.title,
          count: showCounts ? category.count : undefined,
        })),
      ]}
    />
  );
}
