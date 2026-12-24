import { Reveal } from "@/components/motion/reveal";
import { CmsImage } from "@/components/media/cms-image";
import {
  EXPERIENCE_ANCHOR_ID,
  resolveIntroMedia,
  splitHeadingAccent,
} from "@/features/services/lib/experience-page";
import { portableTextToParagraphs } from "@/lib/content/portable-text";
import { hotspotObjectPosition } from "@/lib/content/service-panel";
import type { ServiceDetailContent } from "@/types/content";

import { ExperienceIcon } from "./experience-icon";

type Props = {
  service: ServiceDetailContent;
};

export function ExperienceIntro({ service }: Props) {
  const heading = service.introHeading?.trim() || null;
  const subheading = service.introSubheading?.trim() || null;
  const paragraphs = portableTextToParagraphs(service.description);
  const highlights = (service.features ?? []).filter((item) => item?.title?.trim());
  const media = resolveIntroMedia(service);

  if (!heading && !subheading && paragraphs.length === 0 && highlights.length === 0) {
    return <div id={EXPERIENCE_ANCHOR_ID} />;
  }

  const accent = heading ? splitHeadingAccent(heading, service.introHeadingAccent) : null;
  const subheadingLevel = heading ? 3 : 2;
  const SubheadingTag = `h${subheadingLevel}` as "h2" | "h3";
  const HighlightTag = `h${subheading ? subheadingLevel + 1 : subheadingLevel}` as "h2" | "h3" | "h4";

  return (
    <section
      id={EXPERIENCE_ANCHOR_ID}
      aria-labelledby={heading ? "experience-intro-heading" : undefined}
      aria-label={heading ? undefined : subheading || `About ${service.title}`}
      className="scroll-mt-24 bg-soft-white pt-16 pb-16 sm:pt-20 sm:pb-20 lg:pt-24"
    >
      <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
        {heading ? (
          <Reveal className="text-center">
            <h2
              id="experience-intro-heading"
              className="mx-auto max-w-4xl font-heading text-[2.1rem] leading-tight font-medium tracking-tight text-navy-text sm:text-5xl lg:text-[3.4rem]"
            >
              {accent ? (
                <>
                  {accent.before}
                  <em className="text-brand-gradient pr-1 italic">{accent.accent}</em>
                  {accent.after}
                </>
              ) : (
                heading
              )}
            </h2>
            <span aria-hidden className="mx-auto mt-5 block h-[3px] w-16 rounded-full bg-cta-gradient" />
          </Reveal>
        ) : null}

        <div
          className={
            media
              ? "mt-12 grid items-center gap-10 lg:mt-16 lg:grid-cols-2 lg:gap-16"
              : "mx-auto mt-12 max-w-2xl"
          }
        >
          {media ? (
            <Reveal>
              <div className="relative">
                <div
                  aria-hidden
                  className="pointer-events-none absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-turquoise/20 via-transparent to-neon/15 blur-2xl"
                />
                <CmsImage
                  media={media}
                  fill
                  quality={90}
                  sizes="(max-width: 1023px) calc(100vw - 3rem), (max-width: 1440px) 46vw, 620px"
                  className="relative aspect-[4/3] w-full rounded-[1.5rem] shadow-[var(--shadow-soft)] ring-1 ring-white/70"
                  imageStyle={{ objectPosition: hotspotObjectPosition(media) }}
                />
              </div>
            </Reveal>
          ) : null}

          <Reveal delayMs={100}>
            {subheading ? (
              <SubheadingTag className="font-heading text-[1.75rem] leading-tight font-medium text-navy-text sm:text-[2.1rem]">
                {subheading}
              </SubheadingTag>
            ) : null}
            {paragraphs.length > 0 ? (
              <div className="mt-4 space-y-4 font-sans text-base leading-relaxed text-secondary-text sm:text-[1.05rem]">
                {paragraphs.map((text) => (
                  <p key={text.slice(0, 48)}>{text}</p>
                ))}
              </div>
            ) : null}
            {highlights.length > 0 ? (
              <ul className="mt-7 divide-y divide-subtle-border/80">
                {highlights.map((item, index) => (
                  <li key={`${item.title}-${index}`} className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-pale-blue text-neon ring-1 ring-turquoise/25">
                      <ExperienceIcon iconKey={item.iconKey} />
                    </span>
                    <div>
                      <HighlightTag className="font-heading text-lg leading-snug font-medium text-navy-text">
                        {item.title}
                      </HighlightTag>
                      {item.description ? (
                        <p className="mt-1 font-sans text-sm leading-relaxed text-secondary-text sm:text-[0.95rem]">
                          {item.description}
                        </p>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            ) : null}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
