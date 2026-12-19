import { getSiteUrl, siteConfig } from "@/config/site";
import { resolveBreadcrumbLabel } from "@/features/services/lib/experience-page";
import { servicePathFromSlug } from "@/lib/content/service-paths";
import { resolveMediaRef, resolvePriceLabel } from "@/sanity/lib/media";
import type { ServiceDetailContent } from "@/types/content";

/**
 * Service structured data using only factual CMS fields.
 * Never invents prices, ratings aggregates, or unverified claims.
 */
export function buildServiceJsonLd(service: ServiceDetailContent) {
  const path = servicePathFromSlug(service.slug);
  const url = new URL(path, getSiteUrl()).toString();
  const image = resolveMediaRef(service.heroMedia)?.url;
  const priceLabel = resolvePriceLabel(service.pricing);
  const description =
    service.shortDescription?.trim() ||
    service.summary?.trim() ||
    service.seo?.metaDescription?.trim() ||
    undefined;

  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    url,
    provider: {
      "@type": "Organization",
      name: siteConfig.name,
      url: getSiteUrl(),
    },
  };

  if (description) data.description = description;
  if (image) data.image = image;

  // Only expose offers when a CMS price label exists (including POA).
  if (priceLabel) {
    data.offers = {
      "@type": "Offer",
      url,
      priceCurrency: service.pricing?.currency || "GBP",
      availability: "https://schema.org/InStock",
      ...(typeof service.pricing?.price === "number"
        ? { price: service.pricing.price }
        : { description: priceLabel }),
    };
  }

  return data;
}

export function buildServiceBreadcrumbJsonLd(service: ServiceDetailContent) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: new URL("/", siteUrl).toString() },
      {
        "@type": "ListItem",
        position: 2,
        name: "Experiences",
        item: new URL("/#experiences", siteUrl).toString(),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: resolveBreadcrumbLabel(service),
        item: new URL(servicePathFromSlug(service.slug), siteUrl).toString(),
      },
    ],
  };
}
