import Link from "next/link";

import { CmsImage } from "@/components/media/cms-image";
import { ButtonLink } from "@/components/ui/button-link";
import { proposedRoutes } from "@/config/routes";
import { servicePathFromSlug } from "@/lib/content/service-paths";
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
    <section className="relative overflow-hidden bg-navy-900 text-ivory-50">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(212,175,87,0.14),transparent_40%)]" />
      <div className="relative mx-auto w-full max-w-[var(--width-wide)] px-6 pt-6 lg:px-10">
        <nav aria-label="Breadcrumb" className="text-xs tracking-wide text-ivory-200">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href={proposedRoutes.home} className="hover:text-gold-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-400">
                Home
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link
                href={servicePathFromSlug("360-photo-booth-hire")}
                className="hover:text-gold-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-400"
              >
                Experiences
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li className="text-gold-400">{service.title}</li>
          </ol>
        </nav>
      </div>

      <div className="relative mx-auto grid w-full max-w-[var(--width-wide)] gap-10 px-6 py-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-14 lg:px-10 lg:py-20">
        <div className="max-w-xl">
          {service.eyebrow ? (
            <p className="text-xs font-semibold tracking-[0.22em] text-gold-400 uppercase">
              {service.eyebrow}
            </p>
          ) : null}
          <h1 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl lg:text-6xl">
            {service.title}
          </h1>
          {intro ? (
            <p className="mt-5 text-base leading-relaxed text-ivory-200 sm:text-lg">{intro}</p>
          ) : null}
          {priceLabel ? (
            <p className="mt-5 inline-flex rounded-full bg-gold-500/15 px-4 py-2 text-sm font-medium text-gold-400">
              {priceLabel}
            </p>
          ) : null}
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink cta={primaryCta} />
            {secondaryCta ? (
              <ButtonLink
                cta={{ ...secondaryCta, style: secondaryCta.style ?? "secondary" }}
              />
            ) : null}
          </div>
        </div>

        <div className="relative overflow-hidden rounded-[1.25rem] bg-navy-800 shadow-[var(--shadow-elevated)] ring-1 ring-white/10">
          {service.heroMedia ? (
            <CmsImage
              media={service.heroMedia}
              fill
              priority
              className="aspect-[4/3] w-full"
              sizes="(max-width: 1024px) 100vw, 45vw"
            />
          ) : (
            <div className="flex aspect-[4/3] items-center justify-center text-sm text-ivory-200">
              Image coming soon
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
