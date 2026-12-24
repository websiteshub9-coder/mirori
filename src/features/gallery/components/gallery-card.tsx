"use client";

import { GalleryMedia } from "@/features/gallery/components/gallery-media";
import {
  galleryAltText,
  galleryCategoryLabel,
  galleryDisplayMedia,
  isGalleryVideo,
} from "@/features/gallery/lib/gallery-filters";
import { hotspotObjectPosition } from "@/lib/content/service-panel";
import { cn } from "@/lib/utils/cn";
import type { GalleryItemContent } from "@/types/content";

type Props = {
  item: GalleryItemContent;
  onOpen: () => void;
  /** Tailwind aspect class for the crop, from `galleryCardAspectClass`. */
  aspectClass: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
};

/**
 * Masonry tile. On hover-capable devices the title reveals on hover or focus; on touch
 * devices it stays visible, so opening a photo never depends on hover.
 */
export function GalleryCard({
  item,
  onOpen,
  aspectClass,
  className,
  sizes = "(max-width: 768px) 100vw, 33vw",
  priority = false,
}: Props) {
  const category = galleryCategoryLabel(item);
  const title = item.title?.trim() || item.caption?.trim() || galleryAltText(item);
  const video = isGalleryVideo(item);

  return (
    <figure className={cn("group relative", className)}>
      <button
        type="button"
        onClick={onOpen}
        aria-haspopup="dialog"
        aria-label={`${video ? "Play video" : "Open photo"}: ${title}`}
        className={cn(
          "relative block w-full cursor-zoom-in overflow-hidden rounded-[1.25rem] bg-navy-900 text-left shadow-[var(--shadow-soft)] ring-1 ring-white/70",
          "transition-[box-shadow,transform] duration-500 ease-[var(--motion-ease)] hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]",
          "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon",
          "motion-reduce:transition-none motion-reduce:hover:translate-y-0",
          aspectClass,
        )}
      >
        <GalleryMedia
          item={item}
          sizes={sizes}
          priority={priority}
          imageStyle={{ objectPosition: hotspotObjectPosition(galleryDisplayMedia(item)) }}
          imageClassName="transition-transform duration-700 ease-[var(--motion-ease)] group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/70 via-navy-950/20 to-transparent px-4 pt-12 pb-3.5",
            "transition-opacity duration-300 ease-[var(--motion-ease)] motion-reduce:transition-none",
            "[@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:opacity-100",
          )}
        >
          {category ? (
            <span className="block font-sans text-[0.62rem] font-semibold tracking-[0.2em] text-turquoise uppercase">
              {category}
            </span>
          ) : null}
          <span className="mt-0.5 block font-heading text-[0.95rem] leading-snug text-white sm:text-base">
            {title}
          </span>
        </span>
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute top-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-neon shadow-[var(--shadow-soft)] backdrop-blur",
            "transition-opacity duration-300 motion-reduce:transition-none",
            "[@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:opacity-100",
            video && "hidden",
          )}
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </button>
      {item.caption?.trim() ? <figcaption className="sr-only">{item.caption}</figcaption> : null}
    </figure>
  );
}
