"use client";

import { useMemo, useState } from "react";

import { EquipmentCategoryNavigation } from "@/features/equipment/components/equipment-category-nav";
import { EquipmentGrid } from "@/features/equipment/components/equipment-grid";
import { EquipmentSearch } from "@/features/equipment/components/equipment-search";
import { EquipmentSort } from "@/features/equipment/components/equipment-sort";
import {
  comparableFixedPrice,
  filterAndSortEquipment,
  type EquipmentSortOption,
} from "@/features/equipment/lib/catalogue-filters";
import type {
  EquipmentCardContent,
  EquipmentCategorySummary,
} from "@/types/content";

type Props = {
  items: EquipmentCardContent[];
  categories: EquipmentCategorySummary[];
};

export function CatalogueBrowser({ items, categories }: Props) {
  const [categorySlug, setCategorySlug] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<EquipmentSortOption>("featured");

  const priceSortAvailable = useMemo(
    () => items.some((item) => comparableFixedPrice(item) !== null),
    [items],
  );

  const visible = useMemo(
    () =>
      filterAndSortEquipment({
        items,
        categorySlug,
        search,
        sort: sort === "price-asc" && !priceSortAvailable ? "featured" : sort,
      }),
    [items, categorySlug, search, sort, priceSortAvailable],
  );

  const emptyMessage = (() => {
    if (items.length === 0) {
      return "No published equipment is available yet. Check back soon or contact Mirori to discuss your brief.";
    }
    if (search.trim() && categorySlug) {
      return "No items match this search within the selected category.";
    }
    if (search.trim()) {
      return "No items match your search. Try a different term or clear the search.";
    }
    if (categorySlug) {
      return "No items in this category yet.";
    }
    return "No equipment items to display.";
  })();

  return (
    <section className="bg-pale-blue py-14 sm:py-20">
      <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
        <div className="space-y-6">
          <EquipmentCategoryNavigation
            categories={categories}
            selectedSlug={categorySlug}
            onSelect={setCategorySlug}
          />

          <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_14rem] lg:items-center">
            <EquipmentSearch value={search} onChange={setSearch} />
            <EquipmentSort
              value={sort === "price-asc" && !priceSortAvailable ? "featured" : sort}
              onChange={setSort}
              priceSortAvailable={priceSortAvailable}
            />
          </div>

          <p className="text-sm text-muted" aria-live="polite">
            Showing {visible.length} of {items.length} item{items.length === 1 ? "" : "s"}
          </p>

          <EquipmentGrid
            items={visible}
            showEnquiry
            emptyMessage={emptyMessage}
          />
        </div>
      </div>
    </section>
  );
}
