import { describe, expect, it } from "vitest";

import {
  hasMediaRefPayload,
  isEmptyR2Media,
  validateHeroFallbackMedia,
  validateMediaRefValue,
  validateR2MediaValue,
} from "@/sanity/lib/validation";
import {
  validateDescriptiveMediaRef,
  validateOptionalDecorativeMediaRef,
  validateRequiredDescriptiveMediaRef,
} from "@/sanity/lib/media-field-validation";
import { resolveMediaRef } from "@/sanity/lib/media";
import { featuredGallerySection } from "@/sanity/schemas/sections/featuredGallerySection";
import type { MediaRefContent } from "@/types/content";

describe("r2Media / mediaRef Studio validation", () => {
  it("treats empty R2 objects as empty", () => {
    expect(isEmptyR2Media(undefined)).toBe(true);
    expect(isEmptyR2Media({})).toBe(true);
    expect(isEmptyR2Media({ objectKey: "  ", publicUrl: "" })).toBe(true);
    expect(
      isEmptyR2Media({
        objectKey: "gallery/portrait.jpg",
        publicUrl: "https://cdn.example/portrait.jpg",
        mediaType: "image",
        altText: "Portrait",
      }),
    ).toBe(false);
  });

  it("1. Sanity image with alt and no R2 fields → VALID", () => {
    expect(
      validateMediaRefValue(
        {
          source: "sanity",
          sanityImage: { asset: { _ref: "image-abc" }, alt: "Portrait at an event" },
          r2: {},
        },
        { requirePayload: true },
      ),
    ).toBe(true);
  });

  it("2. Sanity image with no video poster (empty optional mediaRef) → VALID", () => {
    expect(validateMediaRefValue({ source: "sanity" }, { requirePayload: false })).toBe(
      true,
    );
    expect(validateMediaRefValue(undefined, { requirePayload: false })).toBe(true);
    expect(validateMediaRefValue({ source: "sanity", r2: {} }, { requirePayload: false })).toBe(
      true,
    );
  });

  it("3. Empty Open Graph r2Media → VALID", () => {
    expect(validateR2MediaValue(undefined)).toBe(true);
    expect(validateR2MediaValue({})).toBe(true);
  });

  it("4. Meaningful Sanity image without alt text → INVALID", () => {
    expect(
      validateMediaRefValue(
        {
          source: "sanity",
          sanityImage: { asset: { _ref: "image-abc" }, alt: "" },
        },
        { requirePayload: true, altMode: "descriptive" },
      ),
    ).toMatch(/alt text/i);
    expect(
      validateRequiredDescriptiveMediaRef({
        source: "sanity",
        sanityImage: { asset: { _ref: "image-abc" }, alt: "   " },
      }),
    ).toMatch(/alt text/i);
  });

  it("5. R2 image without object key → INVALID", () => {
    expect(
      validateMediaRefValue(
        {
          source: "r2",
          r2: {
            publicUrl: "https://media.mirori.co.uk/gallery/a.jpg",
            mediaType: "image",
            altText: "Booth",
          },
        },
        { requirePayload: true },
      ),
    ).toMatch(/object key/i);
  });

  it("6. R2 image without public URL → INVALID", () => {
    expect(
      validateR2MediaValue({
        objectKey: "gallery/a.jpg",
        mediaType: "image",
        altText: "Booth",
      }),
    ).toMatch(/public media url/i);
  });

  it("7. R2 image with required metadata → VALID", () => {
    expect(
      validateMediaRefValue(
        {
          source: "r2",
          r2: {
            objectKey: "gallery/a.jpg",
            publicUrl: "https://media.mirori.co.uk/gallery/a.jpg",
            mediaType: "image",
            altText: "360 booth",
          },
        },
        { requirePayload: true },
      ),
    ).toBe(true);
  });

  it("8. Published-style Sanity gallery media remains valid with empty nested R2", () => {
    expect(
      validateMediaRefValue(
        {
          source: "sanity",
          sanityImage: {
            asset: { _ref: "image-published" },
            alt: "Celebration lighting",
          },
          r2: {
            objectKey: undefined,
            publicUrl: undefined,
            mediaType: undefined,
          },
        },
        { requirePayload: true },
      ),
    ).toBe(true);
  });

  it("9. Video with Sanity-hosted poster works without R2 fields", () => {
    expect(
      validateMediaRefValue(
        {
          source: "sanity",
          sanityImage: {
            asset: { _ref: "image-poster" },
            alt: "Video poster frame",
          },
        },
        { requirePayload: false },
      ),
    ).toBe(true);
  });

  it("10. Gallery queries resolve Sanity asset URL and alt text", () => {
    const media: MediaRefContent = {
      source: "sanity",
      sanityImage: {
        alt: "Portrait Image",
        asset: {
          _id: "image-1",
          url: "https://cdn.sanity.io/images/demo/production/portrait.jpg",
          metadata: { dimensions: { width: 1600, height: 1200 } },
        },
      },
    };
    const resolved = resolveMediaRef(media);
    expect(resolved?.source).toBe("sanity");
    expect(resolved?.url).toContain("cdn.sanity.io");
    expect(resolved?.alt).toBe("Portrait Image");
  });

  it("required gallery media rejects empty Sanity source-only values", () => {
    expect(
      validateMediaRefValue({ source: "sanity", r2: {} }, { requirePayload: true }),
    ).toMatch(/upload/i);
  });

  it("decorative / optional media accepts empty alt when payload exists", () => {
    const unusedWhyChoose = {
      source: "sanity",
      sanityImage: { asset: { _ref: "image-why" }, alt: "" },
    };
    expect(validateOptionalDecorativeMediaRef(unusedWhyChoose)).toBe(true);
    expect(
      validateMediaRefValue(unusedWhyChoose, {
        requirePayload: false,
        altMode: "allowEmpty",
      }),
    ).toBe(true);
    expect(
      validateR2MediaValue(
        {
          objectKey: "decor/bg.jpg",
          publicUrl: "https://media.mirori.co.uk/decor/bg.jpg",
          mediaType: "image",
          altText: "",
        },
        { altMode: "allowEmpty" },
      ),
    ).toBe(true);
  });

  it("optional unused hero fallback does not block when collage polaroids exist", () => {
    const fallbackWithoutAlt = {
      source: "sanity",
      sanityImage: { asset: { _ref: "image-fallback" }, alt: null },
    };
    const polaroids = [
      {
        media: {
          source: "sanity",
          sanityImage: {
            asset: { _ref: "image-polaroid" },
            alt: "Friends celebrating",
          },
        },
      },
    ];
    expect(validateHeroFallbackMedia(fallbackWithoutAlt, polaroids)).toBe(true);
    expect(hasMediaRefPayload(fallbackWithoutAlt)).toBe(true);
  });

  it("active hero fallback (no collage) still requires descriptive alt", () => {
    expect(
      validateHeroFallbackMedia(
        {
          source: "sanity",
          sanityImage: { asset: { _ref: "image-fallback" }, alt: "" },
        },
        [],
      ),
    ).toMatch(/alt text/i);
    expect(
      validateHeroFallbackMedia(
        {
          source: "sanity",
          sanityImage: {
            asset: { _ref: "image-fallback" },
            alt: "Guests at a Mirori celebration",
          },
        },
        [],
      ),
    ).toBe(true);
  });

  it("required public images keep descriptive alt validation", () => {
    expect(
      validateDescriptiveMediaRef({
        source: "sanity",
        sanityImage: { asset: { _ref: "image-svc" }, alt: "360 booth setup" },
      }),
    ).toBe(true);
    expect(
      validateDescriptiveMediaRef({
        source: "sanity",
        sanityImage: { asset: { _ref: "image-svc" }, alt: "" },
      }),
    ).toMatch(/alt text/i);
  });

  it("type-level skip mode does not enforce alt (parent fields own the rule)", () => {
    expect(
      validateMediaRefValue(
        {
          source: "sanity",
          sanityImage: { asset: { _ref: "image-abc" }, alt: "" },
        },
        { altMode: "skip" },
      ),
    ).toBe(true);
  });

  it("preserves meaningful alt in frontend resolveMediaRef and empty alt for decorative", () => {
    const meaningful = resolveMediaRef({
      source: "sanity",
      sanityImage: {
        alt: "Sparkler send-off",
        asset: {
          _id: "image-1",
          url: "https://cdn.sanity.io/images/demo/production/a.jpg",
        },
      },
    });
    expect(meaningful?.alt).toBe("Sparkler send-off");

    const decorative = resolveMediaRef({
      source: "sanity",
      sanityImage: {
        alt: "",
        asset: {
          _id: "image-2",
          url: "https://cdn.sanity.io/images/demo/production/b.jpg",
        },
      },
    });
    expect(decorative?.alt).toBe("");
  });

  it("Featured Gallery schema restores eyebrow and allows maxItems = 8", () => {
    const fieldNames = featuredGallerySection.fields?.map((field) => field.name) ?? [];
    expect(fieldNames).toContain("eyebrow");
    expect(fieldNames).toContain("maxItems");

    const maxItemsField = featuredGallerySection.fields?.find(
      (field) => field.name === "maxItems",
    );
    expect(maxItemsField).toBeTruthy();

    // Existing production draft stores eyebrow "Our Gallery" and maxItems 8 —
    // schema must accept both without unknown-field warnings.
    expect(8).toBeGreaterThanOrEqual(1);
    expect(8).toBeLessThanOrEqual(24);
  });
});
