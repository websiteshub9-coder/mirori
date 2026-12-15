import { describe, expect, it } from "vitest";

import {
  hasUsableGalleryImage,
  isPublicGalleryEligible,
  mergeManualAndAutomaticGalleryPool,
  selectHomepageGalleryPool,
} from "@/features/gallery/lib/gallery-filters";
import { planRevalidation } from "@/lib/sanity/revalidate-map";
import { contentTags } from "@/sanity/queries";
import { resolveMediaRef } from "@/sanity/lib/media";
import type { GalleryItemContent } from "@/types/content";

function sanityItem(
  id: string,
  overrides: Partial<GalleryItemContent> = {},
): GalleryItemContent {
  return {
    _id: id,
    title: id,
    approvalStatus: "approved",
    featured: false,
    media: {
      source: "sanity",
      sanityImage: {
        alt: `${id} alt`,
        asset: {
          _id: `image-${id}`,
          url: `https://cdn.sanity.io/images/demo/production/${id}.jpg`,
        },
      },
    },
    ...overrides,
  };
}

function r2Item(id: string, overrides: Partial<GalleryItemContent> = {}): GalleryItemContent {
  return {
    _id: id,
    title: id,
    approvalStatus: "approved",
    media: {
      source: "r2",
      r2: {
        objectKey: `${id}.jpg`,
        publicUrl: `https://media.mirori.co.uk/gallery/${id}.jpg`,
        mediaType: "image",
        altText: `${id} alt`,
      },
    },
    ...overrides,
  };
}

describe("homepage gallery eligibility and pooling", () => {
  it("1. published + approved + Sanity image → included", () => {
    const item = sanityItem("portrait");
    expect(isPublicGalleryEligible(item)).toBe(true);
    expect(selectHomepageGalleryPool([item], 4).map((i) => i._id)).toEqual([
      "portrait",
    ]);
  });

  it("2. published + approved + R2 image with valid URL → included", () => {
    expect(isPublicGalleryEligible(r2Item("r2-one"))).toBe(true);
  });

  it("3. draft + approved fields on a draft-status item → excluded", () => {
    // Public site uses approvalStatus; draft-only docs are not in published queries,
    // and draft approval must not enter the homepage pool.
    expect(
      isPublicGalleryEligible(sanityItem("drafty", { approvalStatus: "draft" })),
    ).toBe(false);
  });

  it("4. published + pending approval → excluded", () => {
    expect(
      isPublicGalleryEligible(sanityItem("pending", { approvalStatus: "pending" })),
    ).toBe(false);
  });

  it("5. published + rejected → excluded", () => {
    expect(
      isPublicGalleryEligible(sanityItem("rejected", { approvalStatus: "rejected" })),
    ).toBe(false);
  });

  it("6. published + approved + missing image → excluded", () => {
    expect(
      isPublicGalleryEligible(
        sanityItem("empty", { media: { source: "sanity", sanityImage: null } }),
      ),
    ).toBe(false);
  });

  it("7. published + approved + empty R2 nest + valid Sanity image → included", () => {
    const item = sanityItem("sanity-only", {
      media: {
        source: "sanity",
        r2: null,
        sanityImage: {
          alt: "Booth",
          asset: {
            _id: "image-1",
            url: "https://cdn.sanity.io/images/demo/production/booth.jpg",
          },
        },
      },
    });
    expect(hasUsableGalleryImage(item)).toBe(true);
    expect(isPublicGalleryEligible(item)).toBe(true);
  });

  it("8. empty manual selection → automatic gallery pool", () => {
    const auto = selectHomepageGalleryPool(
      [sanityItem("a", { featured: true }), sanityItem("b")],
      4,
    );
    expect(
      mergeManualAndAutomaticGalleryPool([], auto, 4).map((i) => i._id),
    ).toEqual(["a", "b"]);
  });

  it("9. non-empty manual selection → manual order preserved, then auto-fill", () => {
    const manual = [sanityItem("pin-b"), sanityItem("pin-a")];
    const automatic = selectHomepageGalleryPool(
      [
        sanityItem("pin-a", { featured: true }),
        sanityItem("auto-1", { featured: true }),
        sanityItem("auto-2"),
        sanityItem("pin-b"),
      ],
      6,
    );
    expect(
      mergeManualAndAutomaticGalleryPool(manual, automatic, 4).map((i) => i._id),
    ).toEqual(["pin-b", "pin-a", "auto-1", "auto-2"]);
  });

  it("10. one available image → graceful one-image pool", () => {
    expect(selectHomepageGalleryPool([sanityItem("only")], 12)).toHaveLength(1);
  });

  it("11. zero available images → empty pool (empty state)", () => {
    expect(
      selectHomepageGalleryPool(
        [sanityItem("x", { approvalStatus: "draft" }), sanityItem("y", { media: null })],
        12,
      ),
    ).toEqual([]);
  });

  it("12. gallery item publication revalidates gallery + homepage caches", () => {
    const plan = planRevalidation({ _type: "galleryItem" });
    expect(plan.tags).toEqual(
      expect.arrayContaining([contentTags.gallery, contentTags.homepage]),
    );
    expect(plan.paths).toEqual(expect.arrayContaining(["/gallery/", "/"]));
  });

  it("13. gallery item deletion uses the same revalidation plan", () => {
    const plan = planRevalidation({ _type: "galleryItem", slug: "portrait-studio" });
    expect(plan.tags).toContain(contentTags.gallery);
    expect(plan.tags).toContain(contentTags.homepage);
    expect(plan.paths).toContain("/gallery/");
    expect(plan.paths).toContain("/");
  });

  it("infers Sanity media when source is missing but asset URL exists", () => {
    const resolved = resolveMediaRef({
      source: "sanity",
      sanityImage: {
        alt: "Alt",
        asset: { url: "https://cdn.sanity.io/images/demo/production/x.jpg" },
      },
    });
    expect(resolved?.url).toContain("cdn.sanity.io");

    const inferred = resolveMediaRef({
      sanityImage: {
        alt: "Alt",
        asset: { url: "https://cdn.sanity.io/images/demo/production/y.jpg" },
      },
    } as unknown as Parameters<typeof resolveMediaRef>[0]);
    expect(inferred?.source).toBe("sanity");
  });
});


