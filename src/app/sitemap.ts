import type { MetadataRoute } from "next";

import { listBlogSlugsForStaticParams } from "@/features/blog/load-blog";
import { listEquipmentSlugsForStaticParams } from "@/features/equipment/load-equipment";
import {
  CANONICAL_LOCATION_SLUGS,
  locationPathFromSlug,
} from "@/features/locations/lib/location-slugs";
import { listLocationSlugsForStaticParams } from "@/features/locations/load-location";
import { listServiceSlugsForStaticParams } from "@/features/services/load-service";
import { proposedRoutes } from "@/config/routes";
import { getSiteUrl } from "@/config/site";
import { equipmentPathFromSlug, servicePathFromSlug } from "@/lib/content/service-paths";

/**
 * Expand as CMS pages ship; reconcile with WordPress URLs in migration.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const [serviceSlugs, equipmentSlugs, blogSlugs, locationSlugs] = await Promise.all([
    listServiceSlugsForStaticParams(),
    listEquipmentSlugsForStaticParams(),
    listBlogSlugsForStaticParams(),
    listLocationSlugsForStaticParams(),
  ]);

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/`,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteUrl}${proposedRoutes.about}`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${siteUrl}${proposedRoutes.reviews}`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${siteUrl}${proposedRoutes.faq}`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${siteUrl}${proposedRoutes.contact}`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}${proposedRoutes.blog}`,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${siteUrl}${proposedRoutes.gallery}`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}${proposedRoutes.equipment}`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}${proposedRoutes.privacy}`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${siteUrl}${proposedRoutes.cookies}`,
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
    ...serviceSlugs.filter(isPublicSlug).map((slug) => ({
      url: `${siteUrl}${servicePathFromSlug(slug)}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...equipmentSlugs.filter(isPublicSlug).map((slug) => ({
      url: `${siteUrl}${equipmentPathFromSlug(slug)}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...blogSlugs.filter(isPublicSlug).map((slug) => ({
      url: `${siteUrl}/blog/${slug}/`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...locationEntries.filter(isPublicSlug).map((slug) => ({
      url: `${siteUrl}${locationPathFromSlug(slug)}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}