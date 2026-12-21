"use client";

import type { CSSProperties } from "react";

import { Reveal } from "@/components/motion/reveal";
import { GalleryCard } from "@/features/gallery/components/gallery-card";
import { galleryCardLayout } from "@/features/gallery/lib/gallery-layout";
import type { GalleryItemContent } from "@/types/content";

type Props = {
  items: GalleryItemContent[];
  onOpenItem: (index: number) => void;
  emptyMessage?: string;
  onReset?: () => void;
};

const CARD_SIZES =
  "(max-width: 479px) calc(100vw - 3rem), (max-width: 1023px) calc(50vw - 2.5rem), (max-width: 1440px) 30vw, 410px";

/**
 * Grid masonry without layout JavaScript: each tile spans rows in proportion to its aspect
 * ratio and auto-placement puts it in the shortest column, so visual order follows reading
 * and keyboard order. Tiles reserve their size, so nothing shifts as images load.
 */
export function GalleryGrid({
  items,
  onOpenItem,
  emptyMessage = "No gallery items to display.",
  onReset,
}: Props) {
  if (items.length === 0) {
    return (
      <div
        role="status"
        className="flex flex-col items-center rounded-[1.5rem] border border-dashed border-subtle-border bg-white px-6 py-14 text-center shadow-[var(--shadow-soft)]"
      >
        <span
          aria-hidden
          className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-pale-blue text-neon ring-1 ring-turquoise/25"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4 4" strokeLinecap="round" />
          </svg>
        </span>
        <p className="mt-4 max-w-md font-sans text-base leading-relaxed text-secondary-text">{emptyMessage}</p>
        {onReset ? (
          <button
            type="button"
            onClick={onReset}
            className="mt-5 inline-flex min-h-11 items-center rounded-full border border-neon/35 bg-white px-5 font-sans text-sm font-semibold tracking-wide text-neon transition-colors duration-[var(--motion-fast)] hover:border-neon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon"
          >
            Show all photos
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <div className="mirori-masonry-shell">
      <ul className="mirori-masonry mirori-gallery-fade">
        {items.map((item, index) => {
          const layout = galleryCardLayout(item, index);
          return (
            <Reveal
              key={item._id}
              as="li"
              delayMs={(index % 3) * 70}
              style={{ "--span": layout.rowSpan } as CSSProperties}
            >
              <GalleryCard
                item={item}
                onOpen={() => onOpenItem(index)}
                aspectClass={layout.aspectClass}
                sizes={CARD_SIZES}
              />
            </Reveal>
          );
        })}
      </ul>
    </div>
  );
}
