import Link from "next/link";

import { CmsImage } from "@/components/media/cms-image";
import { servicePathFromSlug } from "@/lib/content/service-paths";
import { resolvePriceLabel } from "@/sanity/lib/media";
import type { ServiceCardContent } from "@/types/content";

type ServiceCardProps = {
  service: ServiceCardContent;
};

export function ServiceCard({ service }: ServiceCardProps) {
  const href = servicePathFromSlug(service.slug);
  const priceLabel =
    resolvePriceLabel(service.pricing) || service.startingPriceLabel?.trim() || null;
  const description = service.shortDescription?.trim() || service.summary?.trim() || "";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[1.1rem] bg-white shadow-[var(--shadow-soft)] ring-1 ring-navy-950/5 transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-elevated)]">
      <Link href={href} className="relative block aspect-[4/3] overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500">
        {priceLabel ? (
          <span className="absolute left-3 top-3 z-10 rounded-full bg-gold-500 px-3 py-1 text-xs font-semibold tracking-wide text-navy-950">
            {priceLabel}
          </span>
        ) : null}
        {service.heroMedia ? (
          <CmsImage
            media={service.heroMedia}
            fill
            sizes="(max-width: 768px) 100vw, 25vw"
            className="h-full w-full"
            imageClassName="transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-navy-800 text-sm text-ivory-200">
            Image coming soon
          </div>
        )}
      </Link>
      <div className="flex flex-1 flex-col px-5 pb-5 pt-4">
        <h3 className="font-serif text-2xl leading-tight text-navy-900">
          <Link href={href} className="hover:text-gold-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500">
            {service.title}
          </Link>
        </h3>
        {description ? <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{description}</p> : null}
        <Link
          href={href}
          className="mt-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-ivory-200 text-navy-900 transition group-hover:border-gold-500 group-hover:bg-gold-500 group-hover:text-navy-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500"
          aria-label={`Explore ${service.title}`}
        >
          →
        </Link>
      </div>
    </article>
  );
}
