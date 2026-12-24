import { Reveal } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button-link";
import { GalleryCollage } from "@/features/homepage/components/gallery-collage";
import { GallerySectionAtmosphere } from "@/features/homepage/components/gallery-section-atmosphere";
import { proposedRoutes } from "@/config/routes";
import type { GalleryItemContent, HomepageSectionContent } from "@/types/content";

type Props = {
  section: HomepageSectionContent;
  items: GalleryItemContent[];
};

export function FeaturedGallerySectionView({ section, items }: Props) {
  const collageItems = items;
  const eyebrow = section.eyebrow?.trim() || "Our Gallery";
  const heading = section.heading?.trim() || "Real Events. Real Moments.";
  const [firstLine, secondLine] = splitHeading(heading);
  const description =
    section.description?.trim() ||
    "A look at the events, setups and experiences we've created.";
  const cta =
    section.cta ??
    ({
      label: "View Gallery →",
      href: proposedRoutes.gallery,
      style: "primary" as const,
    });
  const enableAutoRotation = section.enableAutoRotation !== false;

  return (
    <section className="relative overflow-hidden pt-14 pb-8 sm:pt-16 lg:pt-20 lg:pb-12">
      <GallerySectionAtmosphere />

      <div className="relative z-[1] mx-auto grid w-full max-w-[var(--width-wide)] items-center gap-10 px-5 sm:gap-12 sm:px-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.2fr)] lg:gap-10 lg:px-10 xl:gap-14">
        <Reveal className="mx-auto max-w-md text-center sm:max-w-lg lg:mx-0 lg:max-w-lg lg:py-6 lg:text-left">
          <p className="flex items-center justify-center gap-3 font-sans text-[0.7rem] font-semibold tracking-[0.22em] text-turquoise-deep uppercase lg:justify-start">
            <span aria-hidden className="inline-block h-px w-8 bg-gradient-to-r from-turquoise to-vivid-sky" />
            {eyebrow}
          </p>

          <h2 className="mt-4 font-heading text-[2.15rem] leading-[1.12] font-medium text-navy-text sm:text-5xl lg:text-[3.25rem]">
            {firstLine}
            {secondLine ? (
              <>
                <br />
                <span className="font-heading font-medium text-brand-gradient italic">
                  {secondLine}
                </span>
              </>
            ) : null}
          </h2>

          {description ? (
            <p className="mx-auto mt-5 max-w-md font-sans text-base leading-relaxed text-secondary-text sm:text-lg lg:mx-0">
              {description}
            </p>
          ) : null}

          {cta?.label && cta.href ? (
            <div className="mt-8 flex justify-center lg:justify-start">
              <ButtonLink
                cta={cta}
                tone="onLight"
                className="px-6 py-3.5 shadow-[0_14px_32px_rgba(70,101,240,0.28)] transition-[transform,box-shadow] duration-[var(--motion-fast)] hover:-translate-y-0.5 hover:shadow-[0_18px_36px_rgba(70,101,240,0.34)] motion-reduce:hover:translate-y-0"
              />
            </div>
          ) : null}
        </Reveal>

        {collageItems.length > 0 ? (
          <GalleryCollage
            items={collageItems}
            enableAutoRotation={enableAutoRotation}
          />
        ) : (
          <EmptyGalleryState />
        )}
      </div>
    </section>
  );
}

function EmptyGalleryState() {
  return (
    <div className="relative mx-auto flex aspect-[5/4] w-full max-w-md items-center justify-center rounded-[1.5rem] border border-turquoise/15 bg-white/70 px-6 text-center shadow-[0_18px_40px_rgba(16,38,75,0.06)] backdrop-blur-sm">
      <div>
        <p className="font-heading text-2xl text-navy-text">Gallery coming soon</p>
        <p className="mt-2 font-sans text-sm text-secondary-text">
          Approved event photographs will appear here automatically once published in the Gallery.
        </p>
      </div>
    </div>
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
