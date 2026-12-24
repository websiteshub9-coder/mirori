import { absoluteUrl, getSiteUrl, siteConfig } from "@/config/site";
import { equipmentPathFromSlug } from "@/lib/content/service-paths";
import { portableTextToParagraphs } from "@/lib/content/portable-text";
import { buildOfferJsonLd } from "@/lib/seo/offer-json-ld";
import { resolveMediaRef } from "@/sanity/lib/media";
import type { EquipmentDetailContent } from "@/types/content";

import { equipmentCategoryLabel } from "./category-label";

/**
 * Product structured data only when CMS fields support it.
 * Never fabricates numeric prices, ratings, or availability claims.
 * Items priced on request carry no offer.
 */
export function buildEquipmentJsonLd(item: EquipmentDetailContent) {
  const path = equipmentPathFromSlug(item.slug);
  const url = absoluteUrl(path);
  const image = resolveMediaRef(item.mainImage)?.url;
  const description =
    item.shortDescription?.trim() ||
    item.summary?.trim() ||
    portableTextToParagraphs(item.description).join(" ") ||
    item.seo?.metaDescription?.trim() ||
    undefined;
  const category = equipmentCategoryLabel(item);

  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: item.title,
    url,
    brand: {
      "@type": "Organization",
      name: siteConfig.name,
      url: getSiteUrl(),
    },
  };

  if (description) data.description = description;
  if (image) data.image = image;
  if (category) data.category = category;

  const offer = buildOfferJsonLd(item.pricing, url);
  if (offer) data.offers = offer;

  return data;
}

export function buildEquipmentBreadcrumbJsonLd(item: EquipmentDetailContent) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: absoluteUrl("/"),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Equipment",
        item: absoluteUrl("/equipment/"),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: item.title,
        item: absoluteUrl(equipmentPathFromSlug(item.slug)),
      },
    ],
  };
}
