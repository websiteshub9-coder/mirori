import type { HomepageSectionContent } from "@/types/content";

import { Reveal } from "@/components/motion/reveal";
import { BrandIntroTypewriter } from "@/features/homepage/components/brand-intro-typewriter";
import { BrandIntroWaves } from "@/features/homepage/components/brand-intro-waves";

type Props = {
  section: HomepageSectionContent;
};

export function BrandIntroSectionView({ section }: Props) {
  const heading = section.heading?.trim() || "Premium Event Experiences";
  const highlight = section.eyebrow?.trim() || "by Mirori.";
  const description =
    section.description?.trim() ||
    "We provide photo booths, photography and event equipment for weddings, parties and special events.";

  return (
    <section className="relative overflow-hidden bg-white py-16 sm:py-20 lg:py-24">
      <BrandIntroWaves />

      <div className="relative z-[1] mx-auto max-w-3xl px-6 text-center lg:px-10">
        {/* Complete semantic heading for SEO / screen readers */}
        <h2 className="sr-only">
          {heading} {highlight}
        </h2>

        <div className="relative">
          <BrandIntroTypewriter lineOne={heading} lineTwo={highlight} />
        </div>

        {/* Visible static heading when JavaScript is unavailable */}
        <noscript>
          <p className="font-serif text-4xl leading-[1.15] font-medium text-navy-text sm:text-5xl lg:text-[3.15rem]">
            {heading}
            <span className="relative mt-1 block font-serif font-medium text-brand-gradient italic">
              {highlight}
            </span>
          </p>
        </noscript>

        <Reveal className="mx-auto mt-5 max-w-xl" delayMs={80}>
          <p className="font-sans text-base leading-relaxed text-secondary-text sm:text-lg">
            {description}
          </p>
        </Reveal>

        <Reveal delayMs={160}>
          <div
            aria-hidden
            className="mx-auto mt-7 h-px w-20 bg-gradient-to-r from-turquoise via-vivid-sky to-neon"
          />
        </Reveal>
      </div>
    </section>
  );
}
