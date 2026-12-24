"use client";

import Link from "next/link";
import { useState } from "react";

import { Reveal } from "@/components/motion/reveal";
import { GalleryLightbox } from "@/features/gallery/components/gallery-lightbox";
import { GalleryMedia } from "@/features/gallery/components/gallery-media";
import { galleryAltText } from "@/features/gallery/lib/gallery-filters";
import { cn } from "@/lib/utils/cn";
import type { CtaContent, GalleryItemContent } from "@/types/content";

type Props = {
  heading: string;
  description?: string | null;
  items: GalleryItemContent[];
  cta: CtaContent;
};

export function ExperienceGallery({ heading, description, items, cta }: Props) {
  const [index, setIndex] = useState<number | null>(null);
  if (items.length === 0) return null;

  const columns =
    items.length === 1
      ? "mx-auto max-w-2xl"
      : items.length === 2 || items.length === 4
        ? "sm:grid-cols-2"
        : items.length === 3
          ? "sm:grid-cols-3"
          : "sm:grid-cols-2 lg:grid-cols-3";
  const sizes =
    items.length === 1
      ? "(max-width: 767px) calc(100vw - 3rem), 672px"
      : items.length === 2 || items.length === 4
        ? "(max-width: 639px) calc(100vw - 3rem), (max-width: 1440px) 47vw, 620px"
        : items.length === 3
          ? "(max-width: 639px) calc(100vw - 3rem), (max-width: 1440px) 31vw, 410px"
          : "(max-width: 639px) calc(100vw - 3rem), (max-width: 1023px) 47vw, (max-width: 1440px) 31vw, 410px";

  return (
    <section aria-labelledby="experience-gallery-heading" className="bg-soft-white py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h2
              id="experience-gallery-heading"
              className="font-heading text-3xl leading-tight font-medium text-navy-text sm:text-4xl"
            >
              {heading}
            </h2>
            {description ? (
              <p className="mt-3 font-sans text-base leading-relaxed text-secondary-text">{description}</p>
            ) : null}
          </div>
          <Link
            href={cta.href}
            target={cta.openInNewTab ? "_blank" : undefined}
            rel={cta.openInNewTab ? "noopener noreferrer" : undefined}
            className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-full border border-neon/35 bg-white px-5 py-2.5 font-sans text-sm font-semibold tracking-wide text-neon shadow-[0_6px_16px_rgba(70,101,240,0.08)] transition-[border-color,box-shadow,color] duration-[var(--motion-fast)] hover:border-neon hover:shadow-[0_10px_24px_rgba(70,101,240,0.16)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon sm:self-auto"
          >
            {cta.label.replace(/\s*→\s*$/, "")}
            <span aria-hidden>→</span>
          </Link>
        </div>

        <ul className={cn("mt-8 grid gap-4 sm:mt-10 sm:gap-5", columns)}>
          {items.map((item, itemIndex) => {
            const label = item.title?.trim() || galleryAltText(item) || "photo";
            return (
              <Reveal key={item._id} as="li" delayMs={itemIndex * 80}>
                <button
                  type="button"
                  onClick={() => setIndex(itemIndex)}
                  aria-label={`Open image: ${label}`}
                  aria-haspopup="dialog"
                  className="group relative block aspect-[4/3] w-full overflow-hidden rounded-[1.25rem] bg-navy-900 shadow-[var(--shadow-soft)] ring-1 ring-white/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon"
                >
                  <GalleryMedia
                    item={item}
                    className="h-full w-full"
                    sizes={sizes}
                    imageClassName="transition duration-500 ease-[var(--motion-ease)] group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/45 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none"
                  />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute right-3 bottom-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-neon opacity-0 shadow-[var(--shadow-soft)] backdrop-blur transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </button>
              </Reveal>
            );
          })}
        </ul>
      </div>

      <GalleryLightbox items={items} index={index} onClose={() => setIndex(null)} onChangeIndex={setIndex} />
    </section>
  );
}
