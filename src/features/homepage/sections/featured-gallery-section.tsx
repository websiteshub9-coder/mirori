import Link from "next/link";

import { ButtonLink } from "@/components/ui/button-link";
import { GalleryMedia } from "@/features/gallery/components/gallery-media";
import { proposedRoutes } from "@/config/routes";
import type { GalleryItemContent, HomepageSectionContent } from "@/types/content";

type Props = {
  section: HomepageSectionContent;
  items: GalleryItemContent[];
};

export function FeaturedGallerySectionView({ section, items }: Props) {
  if (items.length === 0) return null;

  const gridItems = items.slice(0, 6);
  const eyebrow = section.eyebrow?.trim() || "Our Gallery";
  const heading = section.heading?.trim() || "Real Events. Real Moments.";
  const [firstLine, secondLine] = splitHeading(heading);

  return (
    <section className="bg-white py-14 sm:py-16 lg:py-20">
      <div className="mx-auto grid w-full max-w-[var(--width-wide)] gap-10 px-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-center lg:gap-14 lg:px-10">
        <div>
          <p className="font-sans text-xs font-semibold tracking-[0.22em] text-neon uppercase">
            {eyebrow}
          </p>
          <h2 className="mt-3 font-serif text-4xl leading-[1.15] font-medium text-navy-text sm:text-5xl">
            {firstLine}
            {secondLine ? (
              <>
                <br />
                <span className="font-serif font-medium text-brand-gradient italic">
                  {secondLine}
                </span>
              </>
            ) : null}
          </h2>
          {section.description ? (
            <p className="mt-5 max-w-md font-sans text-base leading-relaxed text-secondary-text">
              {section.description}
            </p>
          ) : null}
          {section.cta ? (
            <div className="mt-7">
              <ButtonLink cta={section.cta} tone="onLight" />
            </div>
          ) : (
            <div className="mt-7">
              <ButtonLink
                cta={{ label: "View Gallery", href: proposedRoutes.gallery, style: "primary" }}
                tone="onLight"
              />
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
          {gridItems.map((item) => (
            <GalleryTile key={item._id} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}

function splitHeading(heading: string): [string, string | null] {
  const parts = heading.split(/\.\s+/).map((part) => part.trim()).filter(Boolean);
  if (parts.length >= 2) {
    const second = parts.slice(1).join(". ");
    return [`${parts[0]}.`, second.endsWith(".") ? second : `${second}.`];
  }
  const words = heading.split(" ");
  if (words.length > 2) {
    return [words.slice(0, 2).join(" "), words.slice(2).join(" ")];
  }
  return [heading, null];
}

function GalleryTile({ item }: { item: GalleryItemContent }) {
  return (
    <Link
      href={proposedRoutes.gallery}
      className="group relative aspect-square overflow-hidden rounded-2xl bg-pale-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon"
      aria-label={item.title ? `View gallery — ${item.title}` : "View full gallery"}
    >
      <GalleryMedia
        item={item}
        className="h-full w-full"
        sizes="(max-width: 768px) 45vw, 18vw"
        imageClassName="transition duration-500 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        showPlayIndicator
      />
    </Link>
  );
}
