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

export type GalleryPageData = {
  page: GalleryPageContent;
  items: GalleryItemContent[];
  categories: GalleryCategorySummary[];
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

  // Public site only uses approved items from the query; fixtures are already approved.
  const approvedItems = (items ?? []).filter(
    (item) => !item.approvalStatus || item.approvalStatus === "approved",
  );

  return {
    page:
      page ??
      (usingFixtures
        ? devGalleryPageFixture
        : {
            heading: "Gallery",
            introduction:
              "Approved Mirori portfolio images will appear here once published in Sanity.",
            cta: {
              label: "Enquire about your event",
              href: "/contact/",
              style: "primary",
            },
          }),
    items: approvedItems.length
      ? approvedItems
      : usingFixtures
        ? devGalleryFixture.filter((item) => item.approvalStatus === "approved")
        : [],
    categories: categories?.length
      ? categories
      : usingFixtures
        ? devGalleryCategoriesFixture
        : [],
    usingFixtures: usingFixtures && !sanityPresent && !isSanityConfigured(),
  };
}
