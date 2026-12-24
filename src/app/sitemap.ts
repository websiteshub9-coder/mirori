import type { MetadataRoute } from "next";

import { listBlogSlugsForStaticParams } from "@/features/blog/load-blog";
import { listEquipmentSlugsForStaticParams } from "@/features/equipment/load-equipment";
import {
  CANONICAL_LOCATION_SLUGS,
  locationPathFromSlug,
} from "@/features/locations/lib/location-slugs";
import { listLocationSlugsForStaticParams } from "@/features/locations/load-location";
import { listServiceSlugsForStaticParams } from "@/features/services/load-service";
import { legalPathFromSlug } from "@/features/legal/legal-paths";
import { listLegalSlugs } from "@/features/legal/load-legal";
import { proposedRoutes } from "@/config/routes";
import { getCurrentOffers } from "@/sanity/lib/content";
import { absoluteUrl } from "@/config/site";
import { equipmentPathFromSlug, servicePathFromSlug } from "@/lib/content/service-paths";

/**
 * Expand as CMS pages ship; reconcile with WordPress URLs in migration.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [serviceSlugs, equipmentSlugs, blogSlugs, locationSlugs, legalSlugs, offers] = await Promise.all([
    listServiceSlugsForStaticParams(),
    listEquipmentSlugsForStaticParams(),
    listBlogSlugsForStaticParams(),
    listLocationSlugsForStaticParams(),
    listLegalSlugs(),
    getCurrentOffers({ preview: false }).catch(() => null),
  ]);

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: absoluteUrl("/"),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: absoluteUrl(proposedRoutes.about),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: absoluteUrl(proposedRoutes.reviews),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: absoluteUrl(proposedRoutes.faq),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: absoluteUrl(proposedRoutes.contact),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: absoluteUrl(proposedRoutes.blog),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: absoluteUrl(proposedRoutes.gallery),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: absoluteUrl(proposedRoutes.equipment),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: absoluteUrl(proposedRoutes.privacy),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: absoluteUrl(proposedRoutes.cookies),
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const locationEntries =
    locationSlugs.length > 0
      ? locationSlugs
      : [...CANONICAL_LOCATION_SLUGS];

  const isPublicSlug = (slug: string) => Boolean(slug) && slug !== "__pending__";

  return [
    ...staticPages,
    ...(offers?.length
      ? [{ url: absoluteUrl(proposedRoutes.offers), changeFrequency: "weekly" as const, priority: 0.7 }]
      : []),
    ...serviceSlugs.filter(isPublicSlug).map((slug) => ({
      url: absoluteUrl(servicePathFromSlug(slug)),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...equipmentSlugs.filter(isPublicSlug).map((slug) => ({
      url: absoluteUrl(equipmentPathFromSlug(slug)),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...blogSlugs.filter(isPublicSlug).map((slug) => ({
      url: absoluteUrl(`/blog/${slug}/`),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...legalSlugs.map((slug) => ({
      url: absoluteUrl(legalPathFromSlug(slug)),
      changeFrequency: "yearly" as const,
      priority: 0.3,
    })),
    ...locationEntries.filter(isPublicSlug).map((slug) => ({
      url: absoluteUrl(locationPathFromSlug(slug)),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}