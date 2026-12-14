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
  sizes?: string;
  priority?: boolean;
  showPlayIndicator?: boolean;
};

/**
 * Renders gallery image or video poster via existing CmsImage / mediaRef.
 * Does not invent URLs when media is missing.
 */
export function GalleryMedia({
  item,
  className,
  imageClassName,
  sizes = "(max-width: 768px) 100vw, 33vw",
  priority = false,
  showPlayIndicator = true,
}: Props) {
  const media = galleryDisplayMedia(item);
  const resolved = resolveMediaRef(media);
  const video = isGalleryVideo(item);

  if (!media || (!resolved && video && !item.posterImage)) {
    return (
      <div
        className={cn(
          "flex h-full w-full items-center justify-center bg-navy-800 text-sm text-ivory-200",
          className,
        )}
      >
        {video ? "Video preview unavailable" : "Image coming soon"}
      </div>
    );
  }

  if (!resolved || resolved.mediaType === "video") {
    // Video without a resolvable poster — avoid broken playback tiles.
    return (
      <div
        className={cn(
          "relative flex h-full w-full items-center justify-center bg-navy-800 text-sm text-ivory-200",
          className,
        )}
      >
        Video preview unavailable
        {showPlayIndicator ? <PlayBadge /> : null}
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
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-navy-950/70 text-ivory-50 ring-1 ring-white/30">
        <svg viewBox="0 0 24 24" className="h-5 w-5 translate-x-0.5" fill="currentColor">
          <path d="M8 5v14l11-7z" />
        </svg>
      </span>
    </span>
  );
}
