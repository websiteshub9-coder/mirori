import Link from "next/link";
import { stegaClean } from "next-sanity";

import { HeroWaves } from "@/components/hero/hero-waves";
import { CmsImage } from "@/components/media/cms-image";
import { ButtonLink } from "@/components/ui/button-link";
import type { AccentParts } from "@/lib/content/heading-accent";
import { hotspotObjectPosition } from "@/lib/content/service-panel";
import { cn } from "@/lib/utils/cn";
import { resolveMediaRef } from "@/sanity/lib/media";
import type { CtaContent, MediaRefContent } from "@/types/content";

export type HeroCrumb = { label: string; href?: string };

type Props = {
  /** Unique per page; keeps the decorative SVG gradient ids distinct. */
  idPrefix: string;
  breadcrumbs: HeroCrumb[];
  eyebrow?: string | null;
  heading: string;
  headingAccent?: AccentParts | null;
  description?: string | null;
  primaryCta: CtaContent;
  secondaryCta?: CtaContent | null;
  media?: MediaRefContent | null;
  /** Optional portrait crop shown below the `sm` breakpoint. */
  mobileMedia?: MediaRefContent | null;
};

const crumbLink =
  "inline-flex min-h-6 items-center py-1 rounded-sm transition-colors duration-[var(--motion-fast)] hover:text-neon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon";

const LONG_HEADING_CHARS = 32;

const HERO_SIZES = "(max-width: 1023px) calc(100vw - 3rem), (max-width: 1440px) 46vw, 640px";

/** Landscape photos keep a landscape frame instead of being cropped to a narrow portrait. */
function frameAspect(media: MediaRefContent): string {
  const resolved = resolveMediaRef(media);
  const landscape = Boolean(resolved?.width && resolved.height && resolved.width > resolved.height * 1.1);
  return landscape ? "aspect-[4/3] lg:aspect-[5/4]" : "aspect-[4/5] lg:aspect-[5/6]";
}

/** Breadcrumb trail; the last crumb is the current page. */
export function HeroBreadcrumbs({ items }: { items: HeroCrumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="font-sans text-xs tracking-wide text-secondary-text">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((crumb, index) => {
          const last = index === items.length - 1;
          return (
            <li key={`${crumb.label}-${index}`} className="flex items-center gap-x-2">
              {last || !crumb.href ? (
                <span aria-current={last ? "page" : undefined} className={cn(last && "font-semibold text-neon")}>
                  {crumb.label}
                </span>
              ) : (
                <Link href={crumb.href} className={crumbLink}>
                  {crumb.label}
                </Link>
              )}
              {last ? null : (
                <span aria-hidden className="text-subtle-border">
                  /
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/**
 * Two-column page hero: breadcrumb, eyebrow, serif H1 with an optional gradient accent,
 * description, buttons and a framed CMS image. Shared by the gallery, equipment and about pages.
 */
export function EditorialPageHero({
  idPrefix,
  breadcrumbs,
  eyebrow,
  heading,
  headingAccent,
  description,
  primaryCta,
  secondaryCta,
  media,
  mobileMedia,
}: Props) {
  return (
    <section className="relative overflow-hidden bg-soft-white text-navy-text">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-hero-glow" />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 -left-40 h-[28rem] w-[28rem] rounded-full bg-turquoise/10 blur-3xl"
      />
      <HeroWaves idPrefix={idPrefix} />

      <div className="relative mx-auto w-full max-w-[var(--width-wide)] px-6 pt-6 lg:px-10">
        <HeroBreadcrumbs items={breadcrumbs} />
      </div>

      <div className="relative mx-auto grid w-full max-w-[var(--width-wide)] items-center gap-12 px-6 pt-8 pb-24 sm:pb-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16 lg:px-10 lg:pt-10 lg:pb-32">
        <div className="mirori-page-enter max-w-xl">
          {eyebrow ? (
            <p className="flex items-center gap-4 font-sans text-[0.7rem] font-semibold tracking-[0.24em] text-navy-text uppercase">
              {eyebrow}
              <span aria-hidden className="h-px w-12 bg-cta-gradient sm:w-16" />
            </p>
          ) : null}
          <h1
            className={cn(
              "mt-5 font-heading leading-[1.05] font-medium tracking-tight text-navy-text",
              stegaClean(heading).length > LONG_HEADING_CHARS
                ? "text-[2.3rem] sm:text-[3.25rem] lg:text-[clamp(2.6rem,4.4vw,3.6rem)]"
                : "text-[2.6rem] sm:text-6xl lg:text-[clamp(3rem,5vw,4.25rem)]",
            )}
          >
            {headingAccent ? (
              <>
                {headingAccent.before}
                <em className="text-brand-gradient box-decoration-clone pr-1.5 italic">{headingAccent.accent}</em>
                {headingAccent.after}
              </>
            ) : (
              heading
            )}
          </h1>
          {description ? (
            <p className="mt-6 max-w-lg font-sans text-base leading-relaxed text-secondary-text sm:text-lg">
              {description}
            </p>
          ) : null}
          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
            <ButtonLink
              cta={{ ...primaryCta, style: "primary" }}
              tone="onLight"
              className="mirori-velvet-cta min-h-12 px-7"
            />
            {secondaryCta ? (
              <Link
                href={secondaryCta.href}
                target={secondaryCta.openInNewTab ? "_blank" : undefined}
                rel={secondaryCta.openInNewTab ? "noopener noreferrer" : undefined}
                className="inline-flex min-h-12 items-center border-b-2 border-turquoise/60 py-2 font-sans text-sm font-semibold tracking-wide text-navy-text transition-colors duration-[var(--motion-fast)] hover:border-neon hover:text-neon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon"
              >
                {secondaryCta.label}
              </Link>
            ) : null}
          </div>
        </div>

        {media ? (
          <div className="mirori-editorial-hero-media relative mx-auto w-full max-w-md sm:max-w-lg lg:mr-0 lg:max-w-none">
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-6 rounded-[2.5rem] bg-gradient-to-tr from-turquoise/25 via-vivid-sky/10 to-neon/20 blur-2xl"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -right-3 -bottom-3 hidden h-full w-full rounded-[1.75rem] border border-turquoise/40 sm:block lg:-right-5 lg:-bottom-5"
            />
            <div className="relative overflow-hidden rounded-[1.75rem] bg-navy-900 shadow-[var(--shadow-elevated)] ring-1 ring-white/70">
              {mobileMedia ? (
                <CmsImage
                  media={mobileMedia}
                  fill
                  priority
                  quality={90}
                  sizes="calc(100vw - 3rem)"
                  className="aspect-[4/5] w-full sm:hidden"
                  imageStyle={{ objectPosition: hotspotObjectPosition(mobileMedia) }}
                />
              ) : null}
              <CmsImage
                media={media}
                fill
                priority
                quality={90}
                sizes={HERO_SIZES}
                className={cn("w-full", frameAspect(media), mobileMedia && "hidden sm:block")}
                imageStyle={{ objectPosition: hotspotObjectPosition(media) }}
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
