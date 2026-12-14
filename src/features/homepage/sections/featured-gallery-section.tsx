import { Reveal } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button-link";
import { GalleryCollage } from "@/features/homepage/components/gallery-collage";
import { GallerySectionWaves } from "@/features/homepage/components/gallery-section-waves";
import { proposedRoutes } from "@/config/routes";
import type { GalleryItemContent, HomepageSectionContent } from "@/types/content";

type Props = {
  section: HomepageSectionContent;
  items: GalleryItemContent[];
};

export function FeaturedGallerySectionView({ section, items }: Props) {
  if (items.length === 0) return null;

  const collageItems = items.slice(0, 4);
  const eyebrow = section.eyebrow?.trim() || "Our Gallery";
  const heading = section.heading?.trim() || "Real Events. Real Moments.";
  const [firstLine, secondLine] = splitHeading(heading);
  const description =
    section.description?.trim() ||
    "A look at the events, setups and experiences we've created.";
  const cta =
    section.cta ??
    ({
      label: "View Gallery",
      href: proposedRoutes.gallery,
      style: "primary" as const,
    });

  return (
    <section className="relative overflow-hidden bg-soft-white pt-14 pb-6 sm:pt-16 lg:pt-20 lg:pb-8">
      <GallerySectionWaves />

      <div className="relative z-[1] mx-auto grid w-full max-w-[var(--width-wide)] items-center gap-12 px-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.25fr)] lg:gap-10 lg:px-10 xl:gap-14">
        <Reveal className="max-w-md lg:max-w-lg lg:py-6">
          <p className="flex items-center gap-3 font-sans text-[0.7rem] font-semibold tracking-[0.22em] text-turquoise uppercase">
            <span aria-hidden className="inline-block h-px w-8 bg-gradient-to-r from-turquoise to-vivid-sky" />
            {eyebrow}
          </p>

          <h2 className="mt-4 font-serif text-4xl leading-[1.12] font-medium text-navy-text sm:text-5xl lg:text-[3.25rem]">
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

          {description ? (
            <p className="mt-5 max-w-md font-sans text-base leading-relaxed text-secondary-text sm:text-lg">
              {description}
            </p>
          ) : null}

          {cta?.label && cta.href ? (
            <div className="mt-8">
              <ButtonLink
                cta={cta}
                tone="onLight"
                className="px-6 py-3.5 shadow-[0_14px_32px_rgba(70,101,240,0.28)] transition-[transform,box-shadow] duration-[var(--motion-fast)] hover:-translate-y-0.5 hover:shadow-[0_18px_36px_rgba(70,101,240,0.34)] motion-reduce:hover:translate-y-0"
              />
            </div>
          ) : null}
        </Reveal>

        <GalleryCollage items={collageItems} />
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
