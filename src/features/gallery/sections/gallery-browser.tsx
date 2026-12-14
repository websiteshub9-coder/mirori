"use client";

import { useMemo, useState } from "react";

import { GalleryCategoryNavigation } from "@/features/gallery/components/gallery-category-nav";
import { GalleryGrid } from "@/features/gallery/components/gallery-grid";
import { GalleryLightbox } from "@/features/gallery/components/gallery-lightbox";
import { GallerySearch } from "@/features/gallery/components/gallery-search";
import { filterGalleryItems } from "@/features/gallery/lib/gallery-filters";
import type {
  GalleryCategorySummary,
  GalleryItemContent,
} from "@/types/content";

type Props = {
  items: GalleryItemContent[];
  categories: GalleryCategorySummary[];
};

export function GalleryBrowser({ items, categories }: Props) {
  const [categorySlug, setCategorySlug] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const categoriesWithItems = useMemo(() => {
    const used = new Set(
      items.map((item) => item.category?.slug).filter(Boolean) as string[],
    );
    return categories.filter((category) => used.has(category.slug));
  }, [categories, items]);

  const visible = useMemo(
    () =>
      filterGalleryItems({
        items,
        categorySlug,
        search,
      }),
    [items, categorySlug, search],
  );

  const emptyMessage = (() => {
    if (items.length === 0) {
      return "No published gallery images are available yet. Check back soon or enquire with Mirori about your event.";
    }
    if (search.trim() && categorySlug) {
      return "No images match this search within the selected category.";
    }
    if (search.trim()) {
      return "No images match your search. Try a different term or clear the search.";
    }
    if (categorySlug) {
      return "No images in this category yet.";
    }
    return "No gallery items to display.";
  })();

  return (
    <section className="bg-ivory-100 py-14 sm:py-20">
      <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
        <div className="space-y-6">
          <GalleryCategoryNavigation
            categories={categoriesWithItems}
            selectedSlug={categorySlug}
            onSelect={setCategorySlug}
          />
          <GallerySearch value={search} onChange={setSearch} />
          <p className="text-sm text-muted" aria-live="polite">
            Showing {visible.length} of {items.length} item
            {items.length === 1 ? "" : "s"}
          </p>
          <GalleryGrid
            items={visible}
            onOpenItem={setActiveIndex}
            emptyMessage={emptyMessage}
          />
        </div>
      </div>

      <GalleryLightbox
        items={visible}
        index={activeIndex}
        onClose={() => setActiveIndex(null)}
        onChangeIndex={setActiveIndex}
      />
    </section>
  );
}
