"use client";

import { GalleryMedia } from "@/features/gallery/components/gallery-media";
import {
  galleryCategoryLabel,
  isGalleryVideo,
} from "@/features/gallery/lib/gallery-filters";
import { resolveMediaRef } from "@/sanity/lib/media";
import { cn } from "@/lib/utils/cn";
import type { GalleryItemContent } from "@/types/content";

type Props = {
  item: GalleryItemContent;
  onOpen: () => void;
  className?: string;
  sizes?: string;
  priority?: boolean;
};

function aspectClass(item: GalleryItemContent): string {
  const media = item.posterImage || item.media;
  const resolved = resolveMediaRef(media);
  const width = resolved?.width ?? 4;
  const height = resolved?.height ?? 3;
  if (height > width * 1.15) return "aspect-[3/4]";
  if (width > height * 1.15) return "aspect-[4/3]";
  return "aspect-square";
}

export function GalleryCard({
  item,
  onOpen,
  className,
  sizes = "(max-width: 768px) 100vw, 33vw",
  priority = false,
}: Props) {
  const category = galleryCategoryLabel(item);
  const label = item.title?.trim() || item.caption?.trim() || category || "View gallery image";
  const video = isGalleryVideo(item);

  return (
    <figure
      className={cn(
        "mb-4 break-inside-avoid overflow-hidden rounded-[1rem] bg-navy-800 shadow-[var(--shadow-soft)] ring-1 ring-navy-950/5",
        className,
      )}
    >
      <button
        type="button"
        onClick={onOpen}
        className="group relative block w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500"
        aria-label={`${video ? "Play" : "View"} ${label}`}
      >
        <div className={cn("relative w-full overflow-hidden", aspectClass(item))}>
          <GalleryMedia
            item={item}
            sizes={sizes}
            priority={priority}
            imageClassName="transition duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
          <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/75 to-transparent px-3 pt-10 pb-3 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:motion-reduce:opacity-100">
            {category ? (
              <span className="block text-[0.65rem] font-semibold tracking-[0.16em] text-gold-400 uppercase">
                {category}
              </span>
            ) : null}
            {item.title ? (
              <span className="mt-1 block text-sm text-ivory-50">{item.title}</span>
            ) : null}
          </span>
        </div>
      </button>
      {(item.caption || item.title) && (
        <figcaption className="sr-only">
          {[item.title, item.caption].filter(Boolean).join(" — ")}
        </figcaption>
      )}
    </figure>
  );
}
