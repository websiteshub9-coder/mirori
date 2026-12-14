import { getSiteUrl, siteConfig } from "@/config/site";
import { equipmentPathFromSlug } from "@/lib/content/service-paths";
import { portableTextToParagraphs } from "@/lib/content/portable-text";
import { resolveMediaRef, resolvePriceLabel } from "@/sanity/lib/media";
import type { EquipmentDetailContent } from "@/types/content";

import { equipmentCategoryLabel } from "./category-label";

/**
 * Product structured data only when CMS fields support it.
 * Never fabricates numeric prices, ratings, or availability claims.
 * Price-on-request is described textually — not converted to a price.
 */
export function buildEquipmentJsonLd(item: EquipmentDetailContent) {
  const path = equipmentPathFromSlug(item.slug);
  const url = new URL(path, getSiteUrl()).toString();
  const image = resolveMediaRef(item.mainImage)?.url;
  const priceLabel = resolvePriceLabel(item.pricing);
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

  // Only emit Offer when a CMS price label exists (including POA).
  // Numeric `price` only when a real fixed number is present.
  if (priceLabel) {
    const offer: Record<string, unknown> = {
      "@type": "Offer",
      url,
      priceCurrency: item.pricing?.currency || "GBP",
    };

    if (typeof item.pricing?.price === "number" && !item.pricing.priceOnRequest) {
      offer.price = item.pricing.price;
    } else {
      offer.description = priceLabel;
    }

    if (item.availability === "unavailable") {
      offer.availability = "https://schema.org/OutOfStock";
    } else if (item.availability === "coming-soon") {
      offer.availability = "https://schema.org/PreOrder";
    } else if (item.availability === "available" || item.availability === "limited") {
      // Enquiry-led catalogue — use LimitedAvailability rather than InStock store semantics.
      offer.availability = "https://schema.org/LimitedAvailability";
    }

    data.offers = offer;
  }

  return data;
}

export function buildEquipmentBreadcrumbJsonLd(item: EquipmentDetailContent) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: new URL("/", siteUrl).toString(),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Equipment",
        item: new URL("/equipment/", siteUrl).toString(),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: item.title,
        item: new URL(equipmentPathFromSlug(item.slug), siteUrl).toString(),
      },
    ],
  };
}
