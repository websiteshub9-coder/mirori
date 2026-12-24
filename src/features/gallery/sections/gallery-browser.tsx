"use client";

import { useMemo, useState } from "react";

import { GalleryCategoryNavigation } from "@/features/gallery/components/gallery-category-nav";
import { GalleryGrid } from "@/features/gallery/components/gallery-grid";
import { GalleryLightbox } from "@/features/gallery/components/gallery-lightbox";
import { GallerySearch } from "@/features/gallery/components/gallery-search";
import { filterGalleryItems } from "@/features/gallery/lib/gallery-filters";
import { cn } from "@/lib/utils/cn";
import type { GalleryCategorySummary, GalleryItemContent } from "@/types/content";

type Copy = {
  eyebrow?: string | null;
  heading: string;
  description?: string | null;
  searchPlaceholder: string;
  emptyStateMessage: string;
  showResultCount: boolean;
  showCategoryCounts: boolean;
};

type Props = {
  items: GalleryItemContent[];
  categories: Array<GalleryCategorySummary & { count?: number }>;
  copy: Copy;
  anchorId: string;
};

function photoWord(count: number): string {
  return count === 1 ? "photo" : "photos";
}

export function GalleryBrowser({ items, categories, copy, anchorId }: Props) {
  const [categorySlug, setCategorySlug] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const visible = useMemo(
    () => filterGalleryItems({ items, categorySlug, search }),
    [items, categorySlug, search],
  );

  const selectedCategory = categories.find((category) => category.slug === categorySlug) ?? null;
  const query = search.trim();
  const filtered = Boolean(query || categorySlug);

  const resultSummary = (() => {
    if (!filtered) return `Showing all ${items.length} ${photoWord(items.length)}`;
    const scope = selectedCategory ? ` in ${selectedCategory.title}` : "";
    const match = query ? ` matching “${query}”` : "";
    return `${visible.length} of ${items.length} ${photoWord(items.length)}${scope}${match}`;
  })();

  const emptyMessage =
    items.length === 0
      ? "Photographs will appear here once they are published. In the meantime, tell us about your event."
      : copy.emptyStateMessage;

  function reset() {
    setCategorySlug(null);
    setSearch("");
  }

  return (
    <section
      id={anchorId}
      aria-labelledby="gallery-collection-heading"
      className="scroll-mt-24 bg-soft-white pt-12 pb-16 sm:pt-14 sm:pb-20 lg:pb-24"
    >
      <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
        <div className="max-w-2xl">
          {copy.eyebrow ? (
            <p className="font-sans text-[0.7rem] font-semibold tracking-[0.24em] text-turquoise-deep uppercase">
              {copy.eyebrow}
            </p>
          ) : null}
          <h2
            id="gallery-collection-heading"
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
          <div className="mt-8 flex flex-col gap-4 border-y border-subtle-border/80 py-5 sm:mt-10 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
            <GalleryCategoryNavigation
              categories={categories}
              selectedSlug={categorySlug}
              onSelect={setCategorySlug}
              totalCount={items.length}
              showCounts={copy.showCategoryCounts}
            />
            <GallerySearch value={search} onChange={setSearch} placeholder={copy.searchPlaceholder} />
          </div>
        ) : null}

        <div className="mt-5 mb-6 min-h-6 sm:mb-8">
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
              (!copy.showResultCount || items.length === 0) && "sr-only",
            )}
          >
            {items.length > 0 ? resultSummary : ""}
          </p>
        </div>

        <div key={categorySlug ?? "all"}>
          <GalleryGrid
            items={visible}
            onOpenItem={setActiveIndex}
            emptyMessage={emptyMessage}
            onReset={items.length > 0 && filtered ? reset : undefined}
          />
        </div>
      </div>

      <GalleryLightbox
        items={visible}
        index={activeIndex}
        onClose={() => setActiveIndex(null)}
        onChangeIndex={setActiveIndex}
        showServiceLink
      />
    </section>
  );
}
