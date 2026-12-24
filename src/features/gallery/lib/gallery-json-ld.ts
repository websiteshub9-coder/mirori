import { stegaClean } from "next-sanity";

import { absoluteUrl, getSiteUrl, siteConfig } from "@/config/site";
import { proposedRoutes } from "@/config/routes";
import { cleanText } from "@/lib/content/cta";
import type { GalleryPageContent } from "@/types/content";

export function buildGalleryBreadcrumbJsonLd() {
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
        name: "Gallery",
        item: absoluteUrl(proposedRoutes.gallery),
      },
    ],
  };
}

export function buildGalleryCollectionJsonLd(page: GalleryPageContent) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: cleanText(stegaClean(page.heading)) || cleanText(stegaClean(page.title)) || "Gallery",
    description: cleanText(stegaClean(page.introduction)) || undefined,
    url: absoluteUrl(proposedRoutes.gallery),
    isPartOf: {
      "@type": "WebSite",
      name: siteConfig.name,
      url: getSiteUrl(),
    },
  };
}
