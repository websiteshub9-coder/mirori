"use client";

import { useId, useState } from "react";

import { CmsImage } from "@/components/media/cms-image";
import { cn } from "@/lib/utils/cn";
import type { MediaRefContent } from "@/types/content";

type Props = {
  mainImage?: MediaRefContent | null;
  additionalImages?: MediaRefContent[] | null;
  title: string;
};

export function EquipmentGallery({ mainImage, additionalImages, title }: Props) {
  const images = [mainImage, ...(additionalImages ?? [])].filter(
    (media): media is MediaRefContent => Boolean(media),
  );
  const labelId = useId();
  const [active, setActive] = useState(0);

  if (images.length === 0) {
    return (
      <div className="flex aspect-[4/3] items-center justify-center rounded-[1.25rem] bg-navy-800 text-sm text-ivory-200">
        Image coming soon
      </div>
    );
  }

  const current = images[Math.min(active, images.length - 1)]!;
  const caption = current.r2?.caption?.trim() || null;

  function go(delta: number) {
    setActive((index) => (index + delta + images.length) % images.length);
  }

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-[1.25rem] bg-navy-800 shadow-[var(--shadow-elevated)] ring-1 ring-navy-950/10">
        <CmsImage
          media={current}
          fill
          priority
          alt={current.r2?.altText || title}
          className="aspect-[4/3] w-full"
          sizes="(max-width: 1024px) 100vw, 48vw"
        />
        {images.length > 1 ? (
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-navy-950/70 to-transparent p-3">
            <button
              type="button"
              onClick={() => go(-1)}
              className="rounded-md bg-navy-900/70 px-3 py-2 text-sm text-ivory-50 ring-1 ring-white/15 hover:bg-navy-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-400"
              aria-label="Previous image"
            >
              Previous
            </button>
            <p id={labelId} className="text-xs text-ivory-100" aria-live="polite">
              Image {active + 1} of {images.length}
            </p>
            <button
              type="button"
              onClick={() => go(1)}
              className="rounded-md bg-navy-900/70 px-3 py-2 text-sm text-ivory-50 ring-1 ring-white/15 hover:bg-navy-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-400"
              aria-label="Next image"
            >
              Next
            </button>
          </div>
        ) : null}
      </div>

      {caption ? <p className="text-sm text-muted">{caption}</p> : null}

      {images.length > 1 ? (
        <ul className="flex gap-2 overflow-x-auto pb-1" aria-label="Image thumbnails">
          {images.map((media, index) => (
            <li key={`${index}-${media.r2?.objectKey ?? media.source}`}>
              <button
                type="button"
                onClick={() => setActive(index)}
                aria-pressed={index === active}
                aria-label={`Show image ${index + 1}`}
                className={cn(
                  "relative h-16 w-20 overflow-hidden rounded-md ring-2 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500",
                  index === active ? "ring-gold-500" : "ring-transparent hover:ring-navy-900/20",
                )}
              >
                <CmsImage
                  media={media}
                  fill
                  className="h-full w-full"
                  sizes="80px"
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
