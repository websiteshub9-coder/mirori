import Link from "next/link";
import type { ReactNode } from "react";

import { CmsImage } from "@/components/media/cms-image";
import { ButtonLink } from "@/components/ui/button-link";
import { proposedRoutes } from "@/config/routes";
import type { CtaContent, MediaRefContent } from "@/types/content";

type Crumb = { label: string; href?: string };

type Props = {
  eyebrow?: string | null;
  heading: string;
  introduction?: string | null;
  heroMedia?: MediaRefContent | null;
  primaryCta?: CtaContent | null;
  secondaryCta?: CtaContent | null;
  breadcrumbs?: Crumb[];
  endAction?: ReactNode;
};

export function PageHero({
  eyebrow,
  heading,
  introduction,
  heroMedia,
  primaryCta,
  secondaryCta,
  breadcrumbs = [{ label: "Home", href: proposedRoutes.home }, { label: heading }],
  endAction,
}: Props) {
  return (
    <section className="relative overflow-hidden border-b border-subtle-border bg-pale-blue text-navy-text">
      <div className="pointer-events-none absolute inset-0 bg-hero-glow opacity-80" />
      <div className="relative mx-auto flex w-full max-w-[var(--width-wide)] flex-wrap items-center justify-between gap-3 px-6 pt-6 lg:px-10">
        <nav aria-label="Breadcrumb" className="font-sans text-xs tracking-wide text-secondary-text">
          <ol className="flex flex-wrap items-center gap-2">
            {breadcrumbs.map((crumb, index) => (
              <li key={`${crumb.label}-${index}`} className="flex items-center gap-2">
                {index > 0 ? <span aria-hidden>/</span> : null}
                {crumb.href ? (
                  <Link
                    href={crumb.href}
                    className="hover:text-neon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-turquoise-deep">{crumb.label}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        {endAction}
      </div>

      <div
        className={`relative mx-auto grid w-full max-w-[var(--width-wide)] gap-10 px-6 py-12 lg:items-center lg:gap-14 lg:px-10 lg:py-16 ${heroMedia ? "lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]" : ""}`}
      >
        <div className="max-w-xl">
          {eyebrow ? (
            <p className="font-sans text-xs font-semibold tracking-[0.22em] text-turquoise-deep uppercase">
              {eyebrow}
            </p>
          ) : null}
          <h1 className="mt-4 font-heading text-4xl leading-tight font-medium text-navy-text sm:text-5xl lg:text-6xl">
            {heading}
          </h1>
          {introduction ? (
            <p className="mt-5 font-sans text-base leading-relaxed text-secondary-text sm:text-lg">
              {introduction}
            </p>
          ) : null}
          {(primaryCta || secondaryCta) && (
            <div className="mt-8 flex flex-wrap gap-3">
              {primaryCta ? <ButtonLink cta={primaryCta} tone="onLight" /> : null}
              {secondaryCta ? (
                <ButtonLink
                  cta={{ ...secondaryCta, style: secondaryCta.style ?? "secondary" }}
                  tone="onLight"
                />
              ) : null}
            </div>
          )}
        </div>

        {heroMedia ? (
          <div className="relative overflow-hidden rounded-[1.25rem] bg-white shadow-[var(--shadow-soft)] ring-1 ring-subtle-border">
            <CmsImage
              media={heroMedia}
              fill
              priority
              className="aspect-[4/3] w-full"
              sizes="(max-width: 1024px) 100vw, 42vw"
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}
