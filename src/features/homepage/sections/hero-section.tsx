import { PolaroidCollage } from "@/components/hero/polaroid-collage";
import { CmsImage } from "@/components/media/cms-image";
import { ButtonLink } from "@/components/ui/button-link";
import type { HomepageSectionContent } from "@/types/content";

type HeroSectionProps = {
  section: HomepageSectionContent;
};

export function HeroSectionView({ section }: HeroSectionProps) {
  const polaroids = section.polaroids?.filter((frame) => frame.media) ?? [];
  const hasCollage = polaroids.length > 0;

  return (
    <section className="relative overflow-hidden border-b border-subtle-border bg-pale-blue text-navy-text">
      <div className="pointer-events-none absolute inset-0 bg-hero-glow" />
      <div className="relative mx-auto grid w-full max-w-[var(--width-wide)] gap-10 px-6 py-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:items-center lg:gap-12 lg:px-10 lg:py-24 xl:gap-16">
        <div className="max-w-xl">
          {section.eyebrow ? (
            <p className="inline-flex items-center gap-3 text-xs font-semibold tracking-[0.24em] text-turquoise-deep uppercase">
              <span className="hidden h-px w-8 bg-turquoise sm:block" aria-hidden />
              {section.eyebrow}
            </p>
          ) : null}
          {section.heading ? (
            <h1 className="mt-5 font-heading text-4xl leading-[1.05] font-medium text-navy-text sm:text-5xl lg:text-6xl">
              {renderHeadline(section.heading)}
            </h1>
          ) : null}
          {section.supportingText ? (
            <p className="mt-5 max-w-lg font-sans text-base leading-relaxed text-secondary-text sm:text-lg">
              {section.supportingText}
            </p>
          ) : section.description ? (
            <p className="mt-5 max-w-lg font-sans text-base leading-relaxed text-secondary-text sm:text-lg">
              {section.description}
            </p>
          ) : null}

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {section.cta ? <ButtonLink cta={section.cta} tone="onLight" /> : null}
            {section.secondaryCta ? (
              <ButtonLink
                cta={{ ...section.secondaryCta, style: section.secondaryCta.style ?? "secondary" }}
                tone="onLight"
              />
            ) : null}
          </div>

          {section.trustItems && section.trustItems.length > 0 ? (
            <ul className="mt-10 grid gap-4 sm:grid-cols-2">
              {section.trustItems.map((item) => (
                <li
                  key={item.title}
                  className="rounded-lg border border-subtle-border bg-white px-4 py-3 shadow-[var(--shadow-soft)]"
                >
                  <p className="font-sans text-sm font-medium text-navy-text">{item.title}</p>
                  {item.description ? (
                    <p className="mt-1 font-sans text-xs leading-relaxed text-secondary-text">
                      {item.description}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="relative min-h-[22rem] sm:min-h-[28rem] lg:min-h-[34rem]">
          {hasCollage ? (
            <PolaroidCollage frames={polaroids} />
          ) : section.media ? (
            <div className="overflow-hidden rounded-[1.25rem] shadow-[var(--shadow-elevated)] ring-1 ring-white/10">
              <CmsImage
                media={section.media}
                fill
                priority
                className="aspect-[4/5] w-full"
                sizes="(max-width: 1024px) 90vw, 40vw"
              />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/** Emphasize the closing phrase (last 1–2 words) in gold italic. */
function renderHeadline(heading: string) {
  const match = heading.trim().match(/^(.*?)\s+((?:\S+\s+)?\S+\.?)$/);
  if (!match?.[1] || !match[2]) return heading;
  return (
    <>
      {match[1]}{" "}
      <span className="font-heading italic text-turquoise-deep">{match[2]}</span>
    </>
  );
}
