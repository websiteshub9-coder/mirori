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
import { cn } from "@/lib/utils/cn";
import type { EquipmentCardContent, EquipmentCategorySummary } from "@/types/content";

type Copy = {
  eyebrow?: string | null;
  heading: string;
  description?: string | null;
  searchPlaceholder: string;
  emptyStateMessage: string;
};

type Props = {
  items: EquipmentCardContent[];
  categories: Array<EquipmentCategorySummary & { count?: number }>;
  copy: Copy;
  anchorId: string;
};

function itemWord(count: number): string {
  return count === 1 ? "item" : "items";
}

export function CatalogueBrowser({ items, categories, copy, anchorId }: Props) {
  const [categorySlug, setCategorySlug] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<EquipmentSortOption>("featured");

  const priceSortAvailable = useMemo(
    () => items.some((item) => comparableFixedPrice(item) !== null),
    [items],
  );
  const activeSort = sort === "price-asc" && !priceSortAvailable ? "featured" : sort;

  const visible = useMemo(
    () => filterAndSortEquipment({ items, categorySlug, search, sort: activeSort }),
    [items, categorySlug, search, activeSort],
  );

  const selectedCategory = categories.find((category) => category.slug === categorySlug) ?? null;
  const query = search.trim();
  const filtered = Boolean(query || categorySlug);

  const resultSummary = (() => {
    if (!filtered) return `Showing all ${items.length} ${itemWord(items.length)}`;
    const scope = selectedCategory ? ` in ${selectedCategory.title}` : "";
    const match = query ? ` matching “${query}”` : "";
    return `${visible.length} of ${items.length} ${itemWord(items.length)}${scope}${match}`;
  })();

  const emptyMessage =
    items.length === 0
      ? "Catalogue items will appear here once they are published. In the meantime, tell us what your event needs."
      : copy.emptyStateMessage;

  function reset() {
    setCategorySlug(null);
    setSearch("");
  }

  return (
    <section
      id={anchorId}
      aria-labelledby="equipment-catalogue-heading"
      className="scroll-mt-24 bg-soft-white pt-14 pb-16 sm:pt-16 sm:pb-20 lg:pb-24"
    >
      <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
        <div className="max-w-2xl">
          {copy.eyebrow ? (
            <p className="flex items-center gap-4 font-sans text-[0.7rem] font-semibold tracking-[0.24em] text-navy-text uppercase">
              {copy.eyebrow}
              <span aria-hidden className="h-px w-12 bg-cta-gradient" />
            </p>
          ) : null}
          <h2
            id="equipment-catalogue-heading"
            className={cn(
              "font-heading text-3xl leading-tight font-medium text-navy-text sm:text-4xl",
              copy.eyebrow && "mt-3",
            )}
          >
            {copy.heading}
          </h2>
          {copy.description ? (
            <p className="mt-3 font-sans text-base leading-relaxed text-secondary-text">{copy.description}</p>
          ) : null}
        </div>

        {items.length > 0 ? (
          <div className="mt-8 flex flex-col gap-4 border-y border-subtle-border/80 py-5 sm:mt-10 xl:flex-row xl:items-center xl:justify-between xl:gap-8">
            <div className="min-w-0 xl:flex-1">
              <EquipmentCategoryNavigation
                categories={categories}
                selectedSlug={categorySlug}
                onSelect={setCategorySlug}
                totalCount={items.length}
              />
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center xl:shrink-0">
              <EquipmentSearch value={search} onChange={setSearch} placeholder={copy.searchPlaceholder} />
              <EquipmentSort value={activeSort} onChange={setSort} priceSortAvailable={priceSortAvailable} />
            </div>
          </div>
        ) : null}

        <div className="mt-5 mb-6 flex min-h-6 flex-wrap items-baseline justify-between gap-x-6 gap-y-2 sm:mb-8">
          <div>
            {selectedCategory?.description ? (
              <p className="max-w-2xl font-sans text-sm leading-relaxed text-secondary-text">
                {selectedCategory.description}
              </p>
            ) : null}
            <p
              aria-live="polite"
              className={cn(
                "font-sans text-xs font-semibold tracking-[0.14em] text-secondary-text uppercase",
                selectedCategory?.description && "mt-2",
                items.length === 0 && "sr-only",
              )}
            >
              {items.length > 0 ? resultSummary : ""}
            </p>
          </div>
          {filtered && visible.length > 0 ? (
            <button
              type="button"
              onClick={reset}
              className="inline-flex min-h-11 items-center font-sans text-sm font-semibold text-neon underline decoration-turquoise/50 underline-offset-4 transition-colors hover:decoration-neon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon"
            >
              Clear filters
            </button>
          ) : null}
        </div>

        <div key={`${categorySlug ?? "all"}-${activeSort}`}>
          <EquipmentGrid
            items={visible}
            variant="catalogue"
            emptyMessage={emptyMessage}
            onReset={items.length > 0 && filtered ? reset : undefined}
          />
        </div>
      </div>
    </section>
  );
}
