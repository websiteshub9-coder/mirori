import type { CSSProperties } from "react";

import { CmsImage } from "@/components/media/cms-image";
import {
  galleryAltText,
  galleryDisplayMedia,
  isGalleryVideo,
} from "@/features/gallery/lib/gallery-filters";
import { cn } from "@/lib/utils/cn";
import { resolveMediaRef } from "@/sanity/lib/media";
import type { GalleryItemContent } from "@/types/content";

type Props = {
  item: GalleryItemContent;
  className?: string;
  imageClassName?: string;
  /** Inline style for the <img>, e.g. a hotspot object-position. */
  imageStyle?: CSSProperties;
  sizes?: string;
  priority?: boolean;
  showPlayIndicator?: boolean;
};

/**
 * Renders gallery image or video poster via existing CmsImage / mediaRef.
 * Does not invent URLs when media is missing, and never loads the video file itself.
 */
export function GalleryMedia({
  item,
  className,
  imageClassName,
  imageStyle,
  sizes = "(max-width: 768px) 100vw, 33vw",
  priority = false,
  showPlayIndicator = true,
}: Props) {
  const media = galleryDisplayMedia(item);
  const resolved = resolveMediaRef(media);
  const video = isGalleryVideo(item);

  if (!media || !resolved || resolved.mediaType === "video") {
    return (
      <div
        className={cn(
          "relative flex h-full w-full items-center justify-center bg-gradient-to-br from-navy-900 to-navy-800 font-sans text-sm text-white/75",
          className,
        )}
      >
        {video ? (
          <>
            <span className="sr-only">Video</span>
            {showPlayIndicator ? <PlayBadge /> : null}
          </>
        ) : (
          "Image coming soon"
        )}
      </div>
    );
  }

  return (
    <div className={cn("relative h-full w-full", className)}>
      <CmsImage
        media={media}
        alt={galleryAltText(item)}
        fill
        priority={priority}
        sizes={sizes}
        className="h-full w-full"
        imageClassName={imageClassName}
        imageStyle={imageStyle}
      />
      {video && showPlayIndicator ? <PlayBadge /> : null}
    </div>
  );
}

function PlayBadge() {
  return (
    <span
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
      aria-hidden
    >
      <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-white/85 text-neon shadow-[var(--shadow-soft)] ring-1 ring-white/70 backdrop-blur">
        <svg viewBox="0 0 24 24" className="h-5 w-5 translate-x-0.5" fill="currentColor">
          <path d="M8 5v14l11-7z" />
        </svg>
      </span>
    </span>
  );
}
