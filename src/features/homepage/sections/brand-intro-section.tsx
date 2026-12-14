import type { HomepageSectionContent } from "@/types/content";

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
    <section className="relative overflow-hidden bg-white py-14 sm:py-16 lg:py-20">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 opacity-60"
        style={{ backgroundImage: "var(--gradient-wave)" }}
      />
      <div className="relative mx-auto max-w-3xl px-6 text-center lg:px-10">
        <h2 className="font-serif text-4xl leading-[1.15] font-medium text-navy-text sm:text-5xl lg:text-[3.15rem]">
          {heading}
          <span className="mt-1 block font-serif font-medium text-brand-gradient italic">
            {highlight}
          </span>
        </h2>
        <p className="mx-auto mt-5 max-w-xl font-sans text-base leading-relaxed text-secondary-text sm:text-lg">
          {description}
        </p>
        <div
          aria-hidden
          className="mx-auto mt-7 h-px w-20 bg-gradient-to-r from-turquoise via-vivid-sky to-neon"
        />
      </div>
    </section>
  );
}
