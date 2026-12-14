"use client";

import { GalleryCard } from "@/features/gallery/components/gallery-card";
import type { GalleryItemContent } from "@/types/content";

type Props = {
  items: GalleryItemContent[];
  onOpenItem: (index: number) => void;
  emptyMessage?: string;
};

export function GalleryGrid({
  items,
  onOpenItem,
  emptyMessage = "No gallery items to display.",
}: Props) {
  if (items.length === 0) {
    return (
      <div
        role="status"
        className="rounded-[1rem] border border-dashed border-navy-900/15 bg-soft-white px-6 py-12 text-center text-muted"
      >
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
      {items.map((item, index) => (
        <GalleryCard
          key={item._id}
          item={item}
          onOpen={() => onOpenItem(index)}
          priority={index < 3}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
      ))}
    </div>
  );
}
