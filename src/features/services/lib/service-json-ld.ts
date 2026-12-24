import { absoluteUrl, getSiteUrl, siteConfig } from "@/config/site";
import { resolveBreadcrumbLabel } from "@/features/services/lib/experience-page";
import { organizationId } from "@/lib/seo/organization-json-ld";
import { servicePathFromSlug } from "@/lib/content/service-paths";
import { buildOfferJsonLd } from "@/lib/seo/offer-json-ld";
import { resolveMediaRef } from "@/sanity/lib/media";
import type { ServiceDetailContent } from "@/types/content";

/**
 * Service structured data using only factual CMS fields.
 * Never invents prices, ratings aggregates, or unverified claims.
 */
export function buildServiceJsonLd(service: ServiceDetailContent) {
  const path = servicePathFromSlug(service.slug);
  const url = absoluteUrl(path);
  const image = resolveMediaRef(service.heroMedia)?.url;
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
      "@id": organizationId(),
      name: siteConfig.name,
      url: getSiteUrl(),
    },
  };

  if (description) data.description = description;
  if (image) data.image = image;

  const offer = buildOfferJsonLd(service.pricing, url);
  if (offer) data.offers = offer;

  return data;
}

export function buildServiceBreadcrumbJsonLd(service: ServiceDetailContent) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
      {
        "@type": "ListItem",
        position: 2,
        name: "Experiences",
        item: absoluteUrl("/#experiences"),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: resolveBreadcrumbLabel(service),
        item: absoluteUrl(servicePathFromSlug(service.slug)),
      },
    ],
  };
}
