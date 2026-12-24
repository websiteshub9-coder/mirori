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
    <article className="group flex h-full flex-col overflow-hidden rounded-[1.1rem] bg-white shadow-[var(--shadow-soft)] ring-1 ring-subtle-border/80 transition-[transform,box-shadow,ring-color] duration-[var(--motion-fast)] ease-[var(--motion-ease)] hover:-translate-y-1.5 hover:shadow-[var(--shadow-lift)] hover:ring-turquoise/35">
      <Link href={href} className="relative block aspect-[4/3] overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon">
        {priceLabel ? (
          <span className="absolute left-3 top-3 z-10 rounded-full bg-turquoise px-3 py-1 text-xs font-semibold tracking-wide text-navy-950">
            {priceLabel}
          </span>
        ) : null}
        {service.heroMedia ? (
          <CmsImage
            media={service.heroMedia}
            fill
            sizes="(max-width: 768px) 100vw, 25vw"
            className="h-full w-full"
            imageClassName="transition duration-500 ease-[var(--motion-ease)] group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-navy-800 text-sm text-white/75">
            Image coming soon
          </div>
        )}
      </Link>
      <div className="flex flex-1 flex-col px-5 pb-5 pt-4">
        <h3 className="font-heading text-2xl leading-tight text-navy-900">
          <Link href={href} className="transition-colors duration-[var(--motion-fast)] hover:text-neon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon">
            {service.title}
          </Link>
        </h3>
        {description ? <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{description}</p> : null}
        <Link
          href={href}
          className="mt-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-subtle-border text-navy-900 transition duration-[var(--motion-fast)] group-hover:translate-x-0.5 group-hover:border-turquoise group-hover:bg-turquoise group-hover:text-navy-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon"
          aria-label={`Explore ${service.title}`}
        >
          →
        </Link>
      </div>
    </article>
  );
}
