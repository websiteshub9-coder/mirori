import Link from "next/link";

import { CmsImage } from "@/components/media/cms-image";
import { BackNav } from "@/components/navigation/back-nav";
import { ButtonLink } from "@/components/ui/button-link";
import { proposedRoutes } from "@/config/routes";
import { enquiryHrefForService } from "@/features/services/lib/service-slugs";
import { resolvePriceLabel } from "@/sanity/lib/media";
import type { ServiceDetailContent } from "@/types/content";

type Props = {
  service: ServiceDetailContent;
};

export function ServiceHero({ service }: Props) {
  const priceLabel =
    resolvePriceLabel(service.pricing) || service.startingPriceLabel?.trim() || null;
  const intro = service.shortDescription?.trim() || service.summary?.trim() || "";
  const primaryCta = service.cta ?? {
    label: "Get a Quote",
    href: enquiryHrefForService(service.slug),
    style: "primary" as const,
  };
  const secondaryCta = service.secondaryCta;

  return (
    <section className="relative overflow-hidden border-b border-subtle-border bg-pale-blue text-navy-text">
      <div className="pointer-events-none absolute inset-0 bg-hero-glow opacity-80" />
      <div className="relative mx-auto flex w-full max-w-[var(--width-wide)] flex-wrap items-center justify-between gap-3 px-6 pt-6 lg:px-10">
        <nav aria-label="Breadcrumb" className="font-sans text-xs tracking-wide text-secondary-text">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link
                href={proposedRoutes.home}
                className="hover:text-neon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon"
              >
                Home
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link
                href={proposedRoutes.home}
                className="hover:text-neon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon"
              >
                Experiences
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li className="text-turquoise-deep">{service.title}</li>
          </ol>
        </nav>
        <BackNav fallbackHref={proposedRoutes.home} label="Back" />
      </div>

      <div className="relative mx-auto grid w-full max-w-[var(--width-wide)] gap-10 px-6 py-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-14 lg:px-10 lg:py-16">
        <div className="max-w-xl">
          {service.eyebrow ? (
            <p className="font-sans text-xs font-semibold tracking-[0.22em] text-turquoise-deep uppercase">
              {service.eyebrow}
            </p>
          ) : null}
          <h1 className="mt-4 font-heading text-4xl leading-tight font-medium text-navy-text sm:text-5xl lg:text-6xl">
            {service.title}
          </h1>
          {intro ? (
            <p className="mt-5 font-sans text-base leading-relaxed text-secondary-text sm:text-lg">
              {intro}
            </p>
          ) : null}
          {priceLabel ? (
            <p className="mt-5 inline-flex rounded-full bg-turquoise/15 px-4 py-2 font-sans text-sm font-medium text-neon">
              {priceLabel}
            </p>
          ) : null}
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink cta={primaryCta} tone="onLight" />
            {secondaryCta ? (
              <ButtonLink
                cta={{ ...secondaryCta, style: secondaryCta.style ?? "secondary" }}
                tone="onLight"
              />
            ) : null}
          </div>
        </div>

        <div className="relative overflow-hidden rounded-[1.25rem] bg-white shadow-[var(--shadow-soft)] ring-1 ring-subtle-border">
          {service.heroMedia ? (
            <CmsImage
              media={service.heroMedia}
              fill
              priority
              className="aspect-[4/3] w-full"
              sizes="(max-width: 1024px) 100vw, 45vw"
            />
          ) : (
            <div className="flex aspect-[4/3] items-center justify-center font-sans text-sm text-secondary-text">
              Image coming soon
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
