import Link from "next/link";
import { stegaClean } from "next-sanity";

import { HeroWaves } from "@/components/hero/hero-waves";
import { CmsImage } from "@/components/media/cms-image";
import { ButtonLink } from "@/components/ui/button-link";
import { proposedRoutes } from "@/config/routes";
import { resolveGalleryHero } from "@/features/gallery/lib/gallery-page";
import { hotspotObjectPosition } from "@/lib/content/service-panel";
import { cn } from "@/lib/utils/cn";
import type { GalleryPageContent } from "@/types/content";

type Props = {
  page: GalleryPageContent;
};

const crumbLink =
  "inline-flex min-h-6 items-center py-1 rounded-sm transition-colors duration-[var(--motion-fast)] hover:text-neon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon";

const LONG_HEADING_CHARS = 32;

const HERO_SIZES = "(max-width: 1023px) calc(100vw - 3rem), (max-width: 1440px) 46vw, 640px";

export function GalleryHero({ page }: Props) {
  const hero = resolveGalleryHero(page);

  return (
    <section className="relative overflow-hidden bg-soft-white text-navy-text">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-hero-glow" />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 -left-40 h-[28rem] w-[28rem] rounded-full bg-turquoise/10 blur-3xl"
      />
      <HeroWaves idPrefix="gallery" />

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
            <li aria-current="page" className="font-semibold text-neon">
              Gallery
            </li>
          </ol>
        </nav>
      </div>

      <div className="relative mx-auto grid w-full max-w-[var(--width-wide)] items-center gap-12 px-6 pt-8 pb-24 sm:pb-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16 lg:px-10 lg:pt-10 lg:pb-32">
        <div className="mirori-page-enter max-w-xl">
          {hero.eyebrow ? (
            <p className="flex items-center gap-4 font-sans text-[0.7rem] font-semibold tracking-[0.24em] text-navy-text uppercase">
              {hero.eyebrow}
              <span aria-hidden className="h-px w-12 bg-cta-gradient sm:w-16" />
            </p>
          ) : null}
          <h1
            className={cn(
              "mt-5 font-serif leading-[1.05] font-medium tracking-tight text-navy-text",
              stegaClean(hero.heading).length > LONG_HEADING_CHARS
                ? "text-[2.3rem] sm:text-[3.25rem] lg:text-[clamp(2.6rem,4.4vw,3.6rem)]"
                : "text-[2.6rem] sm:text-6xl lg:text-[clamp(3rem,5vw,4.25rem)]",
            )}
          >
            {hero.headingAccent ? (
              <>
                {hero.headingAccent.before}
                <em className="text-brand-gradient pr-1 italic">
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
              cta={{ ...hero.primaryCta, style: "primary" }}
              tone="onLight"
              className="mirori-velvet-cta min-h-12 px-7"
            />
            {hero.secondaryCta ? (
              <Link
                href={hero.secondaryCta.href}
                target={hero.secondaryCta.openInNewTab ? "_blank" : undefined}
                rel={hero.secondaryCta.openInNewTab ? "noopener noreferrer" : undefined}
                className="inline-flex min-h-12 items-center border-b-2 border-turquoise/60 py-2 font-sans text-sm font-semibold tracking-wide text-navy-text transition-colors duration-[var(--motion-fast)] hover:border-neon hover:text-neon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon"
              >
                {hero.secondaryCta.label}
              </Link>
            ) : null}
          </div>
        </div>

        {hero.media ? (
          <div className="mirori-gallery-hero-media relative mx-auto w-full max-w-md sm:max-w-lg lg:mr-0 lg:max-w-none">
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-6 rounded-[2.5rem] bg-gradient-to-tr from-turquoise/25 via-vivid-sky/10 to-neon/20 blur-2xl"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -right-3 -bottom-3 hidden h-full w-full rounded-[1.75rem] border border-turquoise/40 sm:block lg:-right-5 lg:-bottom-5"
            />
            <div className="relative overflow-hidden rounded-[1.75rem] bg-navy-900 shadow-[var(--shadow-elevated)] ring-1 ring-white/70">
              {hero.mobileMedia ? (
                <CmsImage
                  media={hero.mobileMedia}
                  fill
                  priority
                  quality={90}
                  sizes="calc(100vw - 3rem)"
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
                className={cn(
                  "aspect-[4/5] w-full lg:aspect-[5/6]",
                  hero.mobileMedia && "hidden sm:block",
                )}
                imageStyle={{ objectPosition: hotspotObjectPosition(hero.media) }}
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-navy-950/30 to-transparent"
              />
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
