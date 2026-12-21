import { draftMode } from "next/headers";

import {
  getGalleryCategories,
  getGalleryItems,
  getGalleryPage,
} from "@/sanity/lib/content";
import { isSanityConfigured } from "@/sanity/env";
import {
  devGalleryCategoriesFixture,
  devGalleryFixture,
  devGalleryPageFixture,
  shouldUseDevFixtures,
} from "@/sanity/fixtures/development";
import type {
  GalleryCategorySummary,
  GalleryItemContent,
  GalleryPageContent,
} from "@/types/content";

import {
  categoriesWithCounts,
  isDisplayableGalleryItem,
  normalizeGalleryCategory,
  normalizeGalleryItem,
  orderCollectionItems,
  resolveFeaturedCollection,
} from "./lib/gallery-page";

export type GalleryCategoryWithCount = GalleryCategorySummary & { count: number };

export type GalleryPageData = {
  page: GalleryPageContent;
  /** Main grid items: approved and displayable; photos already shown above (hero, featured) last. */
  items: GalleryItemContent[];
  /** Visible categories that have at least one displayable photo. */
  categories: GalleryCategoryWithCount[];
  featured: ReturnType<typeof resolveFeaturedCollection>;
  usingFixtures: boolean;
};

async function resolvePreview(): Promise<boolean> {
  try {
    return (await draftMode()).isEnabled;
  } catch {
    return false;
  }
}

export async function loadGalleryPageData(): Promise<GalleryPageData> {
  const preview = await resolvePreview();
  const usingFixtures = shouldUseDevFixtures();

  const [page, items, categories] = await Promise.all([
    getGalleryPage({ preview }),
    getGalleryItems({ preview }),
    getGalleryCategories({ preview }),
  ]);

  const sanityPresent = Boolean(
    page || (items && items.length > 0) || (categories && categories.length > 0),
  );

  // The query already returns approved items only; this also drops items without usable media.
  const publicItems = (items ?? []).filter(isDisplayableGalleryItem).map(normalizeGalleryItem);
  const resolvedItems = publicItems.length
    ? publicItems
    : usingFixtures
      ? devGalleryFixture.filter(isDisplayableGalleryItem).map(normalizeGalleryItem)
      : [];

  const resolvedCategories = (
    categories?.length ? categories : usingFixtures ? devGalleryCategoriesFixture : []
  ).map(normalizeGalleryCategory);

  const resolvedPage: GalleryPageContent =
    page ??
    (usingFixtures
      ? devGalleryPageFixture
      : {
          heading: "Gallery",
          introduction:
            "Approved Mirori portfolio images will appear here once published in Sanity.",
        });

  const featured = resolveFeaturedCollection(resolvedPage);
  const heroAssetId = resolvedPage.heroMedia?.sanityImage?.asset?._id;
  const shownAboveIds = new Set([
    ...(featured?.items.map((item) => item._id) ?? []),
    ...resolvedItems
      .filter((item) => heroAssetId && item.media?.sanityImage?.asset?._id === heroAssetId)
      .map((item) => item._id),
  ]);

  return {
    page: resolvedPage,
    items: orderCollectionItems(resolvedItems, shownAboveIds),
    categories: categoriesWithCounts(resolvedCategories, resolvedItems),
    featured,
    usingFixtures: usingFixtures && !sanityPresent && !isSanityConfigured(),
  };
}
