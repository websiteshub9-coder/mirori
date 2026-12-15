import { afterEach, describe, expect, it, vi } from "vitest";

import {
  filterGalleryByCategory,
  filterGalleryItems,
  galleryAltText,
  galleryDisplayMedia,
  hasUsableGalleryImage,
  isGalleryVideo,
  matchesGallerySearch,
  selectHomepageGalleryPool,
} from "@/features/gallery/lib/gallery-filters";
import {
  buildGalleryBreadcrumbJsonLd,
  buildGalleryCollectionJsonLd,
} from "@/features/gallery/lib/gallery-json-ld";
import type { GalleryItemContent } from "@/types/content";

const weddings = {
  _id: "cat-weddings",
  title: "Weddings",
  slug: "weddings",
};

const parties = {
  _id: "cat-parties",
  title: "Parties",
  slug: "parties",
};

const sampleItems: GalleryItemContent[] = [
  {
    _id: "1",
    title: "Sparkler send-off",
    description: "Wedding atmosphere",
    caption: "Evening send-off",
    approvalStatus: "approved",
    category: weddings,
    relatedService: { _id: "s1", title: "Wedding Photo", slug: "wedding-event-photography" },
    media: {
      source: "r2",
      r2: {
        objectKey: "a.jpg",
        publicUrl: "/images/fixtures/gallery/sparklers.jpg",
        mediaType: "image",
        altText: "Sparklers",
        width: 1200,
        height: 1600,
      },
    },
  },
  {
    _id: "2",
    title: "Party portraits",
    approvalStatus: "approved",
    category: parties,
    media: {
      source: "r2",
      r2: {
        objectKey: "b.jpg",
        publicUrl: "/images/fixtures/gallery/friends.jpg",
        mediaType: "image",
        altText: "Friends",
        width: 1200,
        height: 1600,
      },
    },
  },
  {
    _id: "3",
    title: "Missing media item",
    approvalStatus: "approved",
    category: parties,
    media: null,
  },
];

describe("gallery filtering and search", () => {
  it("filters by category and supports All", () => {
    expect(filterGalleryByCategory(sampleItems, null)).toHaveLength(3);
    expect(filterGalleryByCategory(sampleItems, "weddings")).toHaveLength(1);
    expect(filterGalleryByCategory(sampleItems, "empty")).toHaveLength(0);
  });

  it("searches title, caption, category and related service", () => {
    expect(matchesGallerySearch(sampleItems[0]!, "sparkler")).toBe(true);
    expect(matchesGallerySearch(sampleItems[0]!, "WEDDINGS")).toBe(true);
    expect(matchesGallerySearch(sampleItems[0]!, "wedding photo")).toBe(true);
    expect(matchesGallerySearch(sampleItems[1]!, "missing")).toBe(false);
  });

  it("combines category and search with empty-state cases", () => {
    expect(
      filterGalleryItems({
        items: sampleItems,
        categorySlug: "parties",
        search: "sparkler",
      }),
    ).toHaveLength(0);

    expect(
      filterGalleryItems({
        items: sampleItems,
        categorySlug: "parties",
        search: "party",
      }),
    ).toHaveLength(1);
  });

  it("handles missing optional fields safely", () => {
    const sparse: GalleryItemContent = { _id: "sparse" };
    expect(matchesGallerySearch(sparse, "")).toBe(true);
    expect(galleryAltText(sparse)).toBe("Gallery image");
    expect(galleryDisplayMedia(sparse)).toBeNull();
    expect(isGalleryVideo(sparse)).toBe(false);
  });
});

describe("homepage gallery pool selection", () => {
  it("excludes items without usable media and prefers featured", () => {
    expect(hasUsableGalleryImage(sampleItems[0]!)).toBe(true);
    expect(hasUsableGalleryImage(sampleItems[2]!)).toBe(false);

    const pool = selectHomepageGalleryPool(
      [
        { ...sampleItems[1]!, featured: false },
        { ...sampleItems[0]!, featured: true },
        sampleItems[2]!,
      ],
      4,
    );

    expect(pool.map((item) => item._id)).toEqual(["1", "2"]);
    expect(pool[0]?._id).toBe("1");
  });
});

describe("gallery media helpers", () => {
  it("prefers poster for video items", () => {
    const videoItem: GalleryItemContent = {
      _id: "v1",
      media: {
        source: "r2",
        r2: {
          objectKey: "clip.mp4",
          publicUrl: "https://example.com/clip.mp4",
          mediaType: "video",
        },
      },
      posterImage: {
        source: "r2",
        r2: {
          objectKey: "poster.jpg",
          publicUrl: "/images/fixtures/gallery/crowd.jpg",
          mediaType: "image",
          altText: "Poster",
        },
      },
    };
    expect(isGalleryVideo(videoItem)).toBe(true);
    expect(galleryDisplayMedia(videoItem)).toBe(videoItem.posterImage);
  });

  it("falls back to media alt text", () => {
    expect(galleryAltText(sampleItems[0]!)).toBe("Sparklers");
  });
});

describe("gallery SEO helpers", () => {
  it("builds breadcrumb and collection structured data without inventing claims", () => {
    const breadcrumbs = buildGalleryBreadcrumbJsonLd();
    expect(breadcrumbs["@type"]).toBe("BreadcrumbList");
    expect(breadcrumbs.itemListElement).toHaveLength(2);

    const collection = buildGalleryCollectionJsonLd({
      heading: "Gallery",
      introduction: "Portfolio moments",
    });
    expect(collection["@type"]).toBe("CollectionPage");
    expect(collection).not.toHaveProperty("offers");
    expect(collection).not.toHaveProperty("aggregateRating");
  });
});

describe("shared gallery fixtures", () => {
  afterEach(() => {
    vi.resetModules();
    vi.unstubAllEnvs();
  });

  it("reuses approved gallery fixtures across homepage and page helpers", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("MIRORI_USE_DEV_FIXTURES", "true");
    const fixtures = await import("@/sanity/fixtures/development");

    expect(fixtures.shouldUseDevFixtures()).toBe(true);
    expect(fixtures.devGalleryFixture.length).toBeGreaterThanOrEqual(4);
    expect(fixtures.devGalleryCategoriesFixture.length).toBeGreaterThanOrEqual(3);
    expect(
      fixtures.devGalleryFixture.every((item) => item.approvalStatus === "approved"),
    ).toBe(true);

    const homepageSection = fixtures.devHomepageFixture.sections?.find(
      (section) => section._type === "featuredGallerySection",
    );
    // Empty manual selection → homepage auto-pulls from the shared approved gallery pool
    expect(homepageSection?.items ?? []).toEqual([]);
    expect(homepageSection?.enableAutoRotation).toBe(true);
    expect(fixtures.devGalleryFixture[0]?._id).toBeTruthy();

    const service = fixtures.getDevServiceBySlug("360-photo-booth-hire");
    expect(service?.gallery?.length).toBeGreaterThan(0);
  });

  it("never enables fixtures in production from MIRORI_USE_DEV_FIXTURES alone", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("MIRORI_USE_DEV_FIXTURES", "true");
    vi.stubEnv("MIRORI_PREVIEW_MODE", undefined);
    const fixtures = await import("@/sanity/fixtures/development");
    expect(fixtures.shouldUseDevFixtures()).toBe(false);
  });
});
