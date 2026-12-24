"use client";

import Link from "next/link";
import { useState } from "react";

import { Reveal } from "@/components/motion/reveal";
import { GalleryLightbox } from "@/features/gallery/components/gallery-lightbox";
import { GalleryMedia } from "@/features/gallery/components/gallery-media";
import {
  galleryAltText,
  galleryCategoryLabel,
  galleryDisplayMedia,
  isGalleryVideo,
} from "@/features/gallery/lib/gallery-filters";
import { hotspotObjectPosition } from "@/lib/content/service-panel";
import { cn } from "@/lib/utils/cn";
import type { CtaContent, GalleryItemContent } from "@/types/content";

type Props = {
  eyebrow?: string | null;
  heading: string;
  description?: string | null;
  cta?: CtaContent | null;
  items: GalleryItemContent[];
};

/** One lead photo; two equal photos; or a lead beside two stacked supporting photos. */
function featuredLayout(supportingCount: number) {
  if (supportingCount === 0) {
    return {
      list: "mx-auto max-w-3xl grid-cols-1",
      leadItem: undefined,
      leadTile: "aspect-[4/5] sm:aspect-[4/3]",
      leadSizes: "(max-width: 767px) calc(100vw - 3rem), 768px",
      supportTile: "",
      supportSizes: "",
    };
  }
  if (supportingCount === 1) {
    const sizes = "(max-width: 639px) calc(100vw - 3rem), (max-width: 1440px) 46vw, 620px";
    return {
      list: "grid-cols-1 sm:grid-cols-2",
      leadItem: undefined,
      leadTile: "aspect-[4/5]",
      leadSizes: sizes,
      supportTile: "aspect-[4/5]",
      supportSizes: sizes,
    };
  }
  return {
    list: "grid-cols-2 md:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] md:grid-rows-2",
    leadItem: "col-span-2 md:col-span-1 md:row-span-2",
    leadTile: "aspect-[4/5] md:aspect-auto md:h-full",
    leadSizes: "(max-width: 767px) calc(100vw - 3rem), (max-width: 1440px) 56vw, 760px",
    supportTile: "aspect-square md:aspect-[16/11]",
    supportSizes: "(max-width: 767px) calc(50vw - 2rem), (max-width: 1440px) 38vw, 520px",
  };
}

/** Curated editorial trio: one lead photograph and up to two supporting photographs. */
export function GalleryFeatured({ eyebrow, heading, description, cta, items }: Props) {
  const [index, setIndex] = useState<number | null>(null);
  if (items.length === 0) return null;

  const [lead, ...supporting] = items;
  const layout = featuredLayout(supporting.length);

  return (
    <section aria-labelledby="gallery-featured-heading" className="bg-soft-white py-14 sm:py-16 lg:py-20">
      <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            {eyebrow ? (
              <p className="font-sans text-[0.7rem] font-semibold tracking-[0.24em] text-turquoise-deep uppercase">
                {eyebrow}
              </p>
            ) : null}
            <h2
              id="gallery-featured-heading"
              className={cn(
                "font-heading text-3xl leading-tight font-medium text-navy-text sm:text-4xl",
                eyebrow && "mt-3",
              )}
            >
              {heading}
            </h2>
            {description ? (
              <p className="mt-3 font-sans text-base leading-relaxed text-secondary-text">{description}</p>
            ) : null}
          </div>
          {cta ? (
            <Link
              href={cta.href}
              target={cta.openInNewTab ? "_blank" : undefined}
              rel={cta.openInNewTab ? "noopener noreferrer" : undefined}
              className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-full border border-neon/35 bg-white px-5 py-2.5 font-sans text-sm font-semibold tracking-wide text-neon shadow-[0_6px_16px_rgba(70,101,240,0.08)] transition-[border-color,box-shadow,color] duration-[var(--motion-fast)] hover:border-neon hover:shadow-[0_10px_24px_rgba(70,101,240,0.16)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon sm:self-auto"
            >
              {cta.label.replace(/\s*→\s*$/, "")}
              <span aria-hidden>→</span>
            </Link>
          ) : null}
        </div>

        <ul className={cn("mt-8 grid gap-4 sm:mt-10 sm:gap-5", layout.list)}>
          <Reveal as="li" className={layout.leadItem}>
            <FeaturedTile
              item={lead!}
              lead
              sizes={layout.leadSizes}
              onOpen={() => setIndex(0)}
              className={layout.leadTile}
            />
          </Reveal>
          {supporting.map((item, itemIndex) => (
            <Reveal key={item._id} as="li" delayMs={(itemIndex + 1) * 90}>
              <FeaturedTile
                item={item}
                sizes={layout.supportSizes}
                onOpen={() => setIndex(itemIndex + 1)}
                className={layout.supportTile}
              />
            </Reveal>
          ))}
        </ul>
      </div>

      <GalleryLightbox
        items={items}
        index={index}
        onClose={() => setIndex(null)}
        onChangeIndex={setIndex}
        showServiceLink
      />
    </section>
  );
}

function FeaturedTile({
  item,
  lead = false,
  sizes,
  onOpen,
  className,
}: {
  item: GalleryItemContent;
  lead?: boolean;
  sizes: string;
  onOpen: () => void;
  className?: string;
}) {
  const title = item.title?.trim() || galleryAltText(item);
  const category = galleryCategoryLabel(item);
  const video = isGalleryVideo(item);

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`${video ? "Play video" : "Open photo"}: ${title}`}
      aria-haspopup="dialog"
      className={cn(
        "group relative block w-full cursor-zoom-in overflow-hidden rounded-[1.5rem] bg-navy-900 text-left shadow-[var(--shadow-soft)] ring-1 ring-white/70 transition-shadow duration-500 hover:shadow-[var(--shadow-elevated)]",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon",
        className,
      )}
    >
      <GalleryMedia
        item={item}
        sizes={sizes}
        imageStyle={{ objectPosition: hotspotObjectPosition(galleryDisplayMedia(item)) }}
        imageClassName="transition duration-700 ease-[var(--motion-ease)] group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/70 via-navy-950/25 to-transparent px-4 pt-14 pb-4 sm:px-5 sm:pb-5"
      >
        {category ? (
          <span className="block font-sans text-[0.65rem] font-semibold tracking-[0.2em] text-turquoise uppercase">
            {category}
          </span>
        ) : null}
        <span
          className={cn(
            "mt-1 block font-heading leading-snug text-white",
            lead ? "text-xl sm:text-2xl" : "text-base sm:text-lg",
          )}
        >
          {title}
        </span>
      </span>
    </button>
  );
}
