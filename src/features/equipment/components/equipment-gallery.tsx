"use client";

import { useState, type KeyboardEvent } from "react";

import { CmsImage } from "@/components/media/cms-image";
import { hotspotObjectPosition } from "@/lib/content/service-panel";
import { cn } from "@/lib/utils/cn";
import { resolveMediaRef } from "@/sanity/lib/media";
import type { MediaRefContent } from "@/types/content";

type Props = {
  mainImage?: MediaRefContent | null;
  additionalImages?: MediaRefContent[] | null;
  title: string;
};

const MAIN_SIZES = "(max-width: 1023px) calc(100vw - 3rem), (max-width: 1440px) 52vw, 740px";

const ARROW_BUTTON =
  "absolute top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-navy-text shadow-[var(--shadow-soft)] ring-1 ring-navy-950/10 transition-[background-color,transform] duration-[var(--motion-fast)] hover:scale-105 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon motion-reduce:hover:scale-100";

export function EquipmentGallery({ mainImage, additionalImages, title }: Props) {
  const images = [mainImage, ...(additionalImages ?? [])].filter(
    (media): media is MediaRefContent => {
      const resolved = media ? resolveMediaRef(media) : null;
      return Boolean(resolved && resolved.mediaType !== "video");
    },
  );
  const [active, setActive] = useState(0);

  if (images.length === 0) {
    return (
      <div className="flex aspect-[4/3] flex-col items-center justify-center gap-3 rounded-[1.5rem] bg-gradient-to-br from-pale-blue via-white to-soft-white ring-1 ring-subtle-border">
        <svg viewBox="0 0 24 24" aria-hidden className="h-10 w-10 text-neon/70" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M12 3.5l8 4v9l-8 4-8-4v-9z" />
          <path d="M4 7.5l8 4 8-4M12 11.5v9" />
        </svg>
        <p className="font-sans text-xs font-semibold tracking-[0.16em] text-secondary-text uppercase">
          Image coming soon
        </p>
      </div>
    );
  }

  const index = Math.min(active, images.length - 1);
  const current = images[index]!;
  const caption = current.r2?.caption?.trim() || null;
  const multiple = images.length > 1;

  function go(delta: number) {
    setActive((value) => (value + delta + images.length) % images.length);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!multiple) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      go(1);
    }
  }

  return (
    <div className="space-y-4">
      <div
        role={multiple ? "group" : undefined}
        aria-roledescription={multiple ? "carousel" : undefined}
        aria-label={multiple ? `${title} images` : undefined}
        onKeyDown={onKeyDown}
        className="relative overflow-hidden rounded-[1.5rem] bg-pale-blue shadow-[var(--shadow-elevated)] ring-1 ring-navy-950/10"
      >
        <CmsImage
          key={index}
          media={current}
          fill
          priority={index === 0}
          quality={90}
          alt={resolveMediaRef(current)?.alt?.trim() ? undefined : title}
          className="mirori-results-fade aspect-[4/3] w-full"
          imageStyle={{ objectPosition: hotspotObjectPosition(current) }}
          sizes={MAIN_SIZES}
        />
        {multiple ? (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Previous image" className={cn(ARROW_BUTTON, "left-3")}>
              <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="m15 6-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next image" className={cn(ARROW_BUTTON, "right-3")}>
              <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="m9 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <p
              aria-live="polite"
              className="absolute right-3 bottom-3 rounded-full bg-navy-950/70 px-3 py-1 font-sans text-xs font-medium text-white"
            >
              Image {index + 1} of {images.length}
            </p>
          </>
        ) : null}
      </div>

      {caption ? <p className="font-sans text-sm text-muted">{caption}</p> : null}

      {multiple ? (
        <ul className="flex gap-3 overflow-x-auto p-1" aria-label="Image thumbnails">
          {images.map((media, thumbIndex) => (
            <li key={`${thumbIndex}-${media.r2?.objectKey ?? media.source}`}>
              <button
                type="button"
                onClick={() => setActive(thumbIndex)}
                aria-pressed={thumbIndex === index}
                aria-label={`Show image ${thumbIndex + 1} of ${images.length}`}
                className={cn(
                  "relative block h-16 w-20 overflow-hidden rounded-xl ring-2 ring-offset-2 ring-offset-soft-white transition-[box-shadow,opacity] duration-[var(--motion-fast)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon sm:h-20 sm:w-24",
                  thumbIndex === index ? "ring-neon" : "opacity-75 ring-transparent hover:opacity-100",
                )}
              >
                <CmsImage
                  media={media}
                  fill
                  className="h-full w-full"
                  imageStyle={{ objectPosition: hotspotObjectPosition(media) }}
                  sizes="96px"
                  alt=""
                />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
