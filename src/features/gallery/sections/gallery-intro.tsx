import { Reveal } from "@/components/motion/reveal";
import { resolveGalleryIntro } from "@/features/gallery/lib/gallery-page";
import type { GalleryPageContent } from "@/types/content";

type Props = {
  page: GalleryPageContent;
};

export function GalleryIntro({ page }: Props) {
  const intro = resolveGalleryIntro(page);
  if (!intro) return null;

  return (
    <section aria-labelledby="gallery-intro-heading" className="bg-soft-white pt-6 pb-4 sm:pt-8">
      <Reveal className="mx-auto w-full max-w-[var(--width-wide)] px-6 text-center lg:px-10">
        {intro.eyebrow ? (
          <p className="font-sans text-[0.7rem] font-semibold tracking-[0.24em] text-turquoise-deep uppercase">
            {intro.eyebrow}
          </p>
        ) : null}
        <h2
          id="gallery-intro-heading"
          className="mx-auto mt-4 max-w-3xl font-heading text-[2rem] leading-tight font-medium tracking-tight text-navy-text sm:text-[2.6rem] lg:text-5xl"
        >
          {intro.headingAccent ? (
            <>
              {intro.headingAccent.before}
              <em className="text-brand-gradient pr-1 italic">{intro.headingAccent.accent}</em>
              {intro.headingAccent.after}
            </>
          ) : (
            intro.heading
          )}
        </h2>
        <span aria-hidden className="mx-auto mt-5 block h-[3px] w-16 rounded-full bg-cta-gradient" />
        {intro.description ? (
          <p className="mx-auto mt-6 max-w-2xl font-sans text-base leading-relaxed text-secondary-text sm:text-lg">
            {intro.description}
          </p>
        ) : null}
      </Reveal>
    </section>
  );
}
