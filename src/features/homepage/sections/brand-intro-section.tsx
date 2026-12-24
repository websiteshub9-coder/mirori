import type { HomepageSectionContent } from "@/types/content";

import { Reveal } from "@/components/motion/reveal";
import { BrandIntroStudio } from "@/features/homepage/components/brand-intro-studio";
import { BrandIntroTypewriter } from "@/features/homepage/components/brand-intro-typewriter";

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
    <section className="relative overflow-hidden py-16 sm:py-20 lg:min-h-[30rem] lg:py-24">
      <BrandIntroStudio />

      {/* Extra horizontal inset keeps copy clear of side equipment (xl+ props) */}
      <div className="relative z-[1] mx-auto flex max-w-3xl flex-col items-center px-6 pb-12 text-center sm:px-10 lg:max-w-[38rem] lg:px-8 lg:pb-0 xl:max-w-[36rem] 2xl:max-w-[40rem]">
        {/* Complete semantic heading for SEO / screen readers */}
        <h2 className="sr-only">
          {heading} {highlight}
        </h2>

        <div className="relative w-full max-w-2xl">
          <BrandIntroTypewriter
            key={`${heading}::${highlight}`}
            lineOne={heading}
            lineTwo={highlight}
          />
        </div>

        {/* Visible static heading when JavaScript is unavailable */}
        <noscript>
          <p className="font-heading text-4xl leading-[1.15] font-medium text-navy-900 sm:text-5xl lg:text-[3.25rem]">
            {heading}
            <span className="relative mt-1 block font-heading font-medium text-brand-gradient italic">
              {highlight}
            </span>
          </p>
        </noscript>

        <Reveal className="mx-auto mt-6 max-w-xl" delayMs={80}>
          <p className="font-sans text-base leading-relaxed text-secondary-text sm:text-lg">
            {description}
          </p>
        </Reveal>

        <Reveal delayMs={160}>
          <div
            aria-hidden
            className="mx-auto mt-7 h-px w-16 bg-gradient-to-r from-turquoise via-vivid-sky to-neon"
          />
        </Reveal>
      </div>
    </section>
  );
}
