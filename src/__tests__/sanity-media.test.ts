import { describe, expect, it } from "vitest";

import { resolveMediaRef, resolvePriceLabel } from "@/sanity/lib/media";
import type { MediaRefContent } from "@/types/content";

describe("resolveMediaRef", () => {
  it("resolves R2 media", () => {
    const media: MediaRefContent = {
      source: "r2",
      r2: {
        objectKey: "gallery/example.jpg",
        publicUrl: "https://media.mirori.co.uk/gallery/example.jpg",
        mediaType: "image",
        altText: "Example",
        width: 1200,
        height: 800,
      },
    };

    const resolved = resolveMediaRef(media);
    expect(resolved?.source).toBe("r2");
    expect(resolved?.url).toContain("media.mirori.co.uk");
    expect(resolved?.alt).toBe("Example");
  });

  it("resolves Sanity development assets", () => {
    const media: MediaRefContent = {
      source: "sanity",
      sanityImage: {
        asset: {
          _id: "image-1",
          url: "https://cdn.sanity.io/images/example.jpg",
          metadata: { dimensions: { width: 800, height: 600 } },
        },
        alt: "Dev image",
      },
    };

    const resolved = resolveMediaRef(media);
    expect(resolved?.source).toBe("sanity");
    expect(resolved?.url).toContain("cdn.sanity.io");
    expect(resolved?.mediaType).toBe("image");
  });

  it("returns null for incomplete media", () => {
    expect(resolveMediaRef(null)).toBeNull();
    expect(resolveMediaRef({ source: "r2", r2: null })).toBeNull();
    expect(resolveMediaRef({ source: "sanity", sanityImage: {} })).toBeNull();
  });

  it("marks local fixture paths as local source", () => {
    const media = {
      source: "r2" as const,
      r2: {
        objectKey: "fixtures/hero/main.jpg",
        publicUrl: "/images/fixtures/hero/main.jpg",
        mediaType: "image" as const,
        altText: "Fixture",
      },
    };
    const resolved = resolveMediaRef(media);
    expect(resolved?.source).toBe("local");
    expect(resolved?.url).toBe("/images/fixtures/hero/main.jpg");
  });
});

describe("resolvePriceLabel", () => {
  it("prefers explicit labels and supports price-on-request", () => {
    expect(resolvePriceLabel({ priceLabel: "From £399" })).toBe("From £399");
    expect(resolvePriceLabel({ priceOnRequest: true })).toBe("Price on request");
    expect(resolvePriceLabel(null)).toBeNull();
    expect(resolvePriceLabel({})).toBeNull();
  });

  it("formats numeric GBP prices", () => {
    const label = resolvePriceLabel({ price: 250, currency: "GBP" });
    expect(label).toContain("250");
  });
});
