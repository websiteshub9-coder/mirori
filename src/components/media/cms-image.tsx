import type { CSSProperties } from "react";
import Image from "next/image";

import { resolveMediaRef } from "@/sanity/lib/media";
import { cn } from "@/lib/utils/cn";
import type { MediaRefContent } from "@/types/content";

type CmsImageProps = {
  media?: MediaRefContent | null;
  alt?: string;
  className?: string;
  imageClassName?: string;
  /** Inline style for the <img> (e.g. object-position from a Studio hotspot). */
  imageStyle?: CSSProperties;
  sizes?: string;
  /** Encoder quality (75 default, 90 for hero-style photography). */
  quality?: 75 | 90;
  priority?: boolean;
  fill?: boolean;
  width?: number;
  height?: number;
};

export function CmsImage({
  media,
  alt,
  className,
  imageClassName,
  imageStyle,
  sizes = "(max-width: 768px) 100vw, 50vw",
  quality,
  priority = false,
  fill = false,
  width,
  height,
}: CmsImageProps) {
  const resolved = resolveMediaRef(media);
  if (!resolved || resolved.mediaType === "video") return null;

  const finalAlt = alt?.trim() || resolved.alt?.trim() || "";
  const unoptimized = resolved.source === "local";

  if (fill) {
    return (
      <div className={cn("relative overflow-hidden", className)}>
        <Image
          src={resolved.url}
          alt={finalAlt}
          fill
          sizes={sizes}
          quality={quality}
          priority={priority}
          unoptimized={unoptimized}
          className={cn("h-full w-full object-cover", imageClassName)}
          style={imageStyle}
        />
      </div>
    );
  }

  return (
    <Image
      src={resolved.url}
      alt={finalAlt}
      width={width ?? resolved.width ?? 1200}
      height={height ?? resolved.height ?? 900}
      sizes={sizes}
      quality={quality}
      priority={priority}
      unoptimized={unoptimized}
      className={cn(imageClassName, className)}
      style={imageStyle}
    />
  );
}
