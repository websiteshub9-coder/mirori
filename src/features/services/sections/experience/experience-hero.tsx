import Link from "next/link";
import { stegaClean } from "next-sanity";

import { HeroWaves } from "@/components/hero/hero-waves";
import { CmsImage } from "@/components/media/cms-image";
import { ButtonLink } from "@/components/ui/button-link";
import { proposedRoutes } from "@/config/routes";
import {
  EXPERIENCES_INDEX_HREF,
  resolveExperienceHero,
} from "@/features/services/lib/experience-page";
import { hotspotObjectPosition } from "@/lib/content/service-panel";
import { cn } from "@/lib/utils/cn";
import type { ServiceDetailContent } from "@/types/content";

type Props = {
  service: ServiceDetailContent;
};

const crumbLink =
  "inline-flex min-h-6 items-center py-1 rounded-sm transition-colors duration-[var(--motion-fast)] hover:text-neon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon";

/** Tagline-length headings step down a size so they stay within ~4 lines. */
const LONG_HEADING_CHARS = 32;

const HERO_SIZES = "(max-width: 1023px) calc(100vw - 3rem), (max-width: 1440px) 48vw, 680px";

export function ExperienceHero({ service }: Props) {
  const hero = resolveExperienceHero(service);

  return (
    <section className="relative overflow-hidden bg-soft-white text-navy-text">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-hero-glow" />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 -left-40 h-[28rem] w-[28rem] rounded-full bg-turquoise/10 blur-3xl"
      />
      <HeroWaves idPrefix="experience" />

      <div className="relative mx-auto w-full max-w-[var(--width-wide)] px-6 pt-6 lg:px-10">
        <nav aria-label="Breadcrumb" className="font-sans text-xs tracking-wide text-secondary-text">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <li>
              <Link href={proposedRoutes.home} className={crumbLink}>
                Home
              </Link>
            </li>
            <li aria-hidden className="text-subtle-border">
              /
            </li>
            <li>
              <Link href={EXPERIENCES_INDEX_HREF} className={crumbLink}>
                Experiences
              </Link>
            </li>
            <li aria-hidden className="text-subtle-border">
              /
            </li>
            <li aria-current="page" className="font-semibold text-neon">
              {hero.breadcrumbLabel}
            </li>
          </ol>
        </nav>
      </div>

      <div className="relative mx-auto grid w-full max-w-[var(--width-wide)] items-center gap-10 px-6 pt-8 pb-20 sm:pb-24 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-14 lg:px-10 lg:pt-10 lg:pb-28">
        <div className="max-w-xl">
          {hero.eyebrow ? (
            <p className="flex items-center gap-4 font-sans text-[0.7rem] font-semibold tracking-[0.24em] text-navy-text uppercase">
              {hero.eyebrow}
              <span aria-hidden className="h-px w-12 bg-cta-gradient sm:w-16" />
            </p>
          ) : null}
          <h1
            className={cn(
              "mt-5 font-heading leading-[1.05] font-medium tracking-tight text-navy-text",
              stegaClean(hero.heading).length > LONG_HEADING_CHARS
                ? "text-[2.3rem] sm:text-[3.25rem] lg:text-[3.6rem]"
                : "text-[2.6rem] sm:text-6xl lg:text-[4.25rem]",
            )}
          >
            {hero.headingAccent ? (
              <>
                {hero.headingAccent.before}
                <em className="text-brand-gradient pr-1 whitespace-nowrap italic">
                  {hero.headingAccent.accent}
                </em>
                {hero.headingAccent.after}
              </>
            ) : (
              hero.heading
            )}
          </h1>
          {hero.description ? (
            <p className="mt-6 max-w-lg font-sans text-base leading-relaxed text-secondary-text sm:text-lg">
              {hero.description}
            </p>
          ) : null}
          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
            <ButtonLink
              cta={{ ...hero.primaryCta, style: hero.primaryCta.style ?? "primary" }}
              tone="onLight"
              className="mirori-velvet-cta min-h-12 px-7"
            />
            {hero.secondaryCta ? (
              <Link
                href={hero.secondaryCta.href}
                className="inline-flex min-h-12 items-center border-b-2 border-turquoise/60 py-2 font-sans text-sm font-semibold tracking-wide text-navy-text transition-colors duration-[var(--motion-fast)] hover:border-neon hover:text-neon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon"
              >
                {hero.secondaryCta.label}
              </Link>
            ) : null}
          </div>
        </div>

        <div className="relative">
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-6 rounded-[2.5rem] bg-gradient-to-tr from-turquoise/25 via-vivid-sky/10 to-neon/20 blur-2xl"
          />
          <div className="relative overflow-hidden rounded-[1.75rem] bg-navy-900 shadow-[var(--shadow-elevated)] ring-1 ring-white/70">
            {hero.media ? (
              <>
                {hero.mobileMedia ? (
                  <CmsImage
                    media={hero.mobileMedia}
                    fill
                    priority
                    quality={90}
                    sizes="100vw"
                    className="aspect-[4/5] w-full sm:hidden"
                    imageStyle={{ objectPosition: hotspotObjectPosition(hero.mobileMedia) }}
                  />
                ) : null}
                <CmsImage
                  media={hero.media}
                  fill
                  priority
                  quality={90}
                  sizes={HERO_SIZES}
                  className={
                    hero.mobileMedia
                      ? "hidden aspect-[16/11] w-full sm:block lg:aspect-square"
                      : "aspect-[4/5] w-full sm:aspect-[16/11] lg:aspect-square"
                  }
                  imageStyle={{ objectPosition: hotspotObjectPosition(hero.media) }}
                />
              </>
            ) : (
              <div className="flex aspect-[4/5] w-full items-center justify-center bg-pale-blue font-sans text-sm text-secondary-text sm:aspect-[16/11] lg:aspect-square">
                Image coming soon
              </div>
            )}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-navy-950/35 to-transparent"
            />
          </div>
        </div>
      </div>
    </section>
  );
}