import { getSiteUrl, siteConfig } from "@/config/site";
import { proposedRoutes } from "@/config/routes";
import type { GalleryPageContent } from "@/types/content";

export function buildGalleryBreadcrumbJsonLd() {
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
        name: "Gallery",
        item: new URL(proposedRoutes.gallery, siteUrl).toString(),
      },
    ],
  };
}

export function buildGalleryCollectionJsonLd(page: GalleryPageContent) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: page.heading || page.title || "Gallery",
    description: page.introduction || undefined,
    url: new URL(proposedRoutes.gallery, getSiteUrl()).toString(),
    isPartOf: {
      "@type": "WebSite",
      name: siteConfig.name,
      url: getSiteUrl(),
    },
  };
}
