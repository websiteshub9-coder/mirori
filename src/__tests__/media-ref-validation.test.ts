import { describe, expect, it } from "vitest";

import {
  isEmptyR2Media,
  validateMediaRefValue,
  validateR2MediaValue,
} from "@/sanity/lib/validation";
import { resolveMediaRef } from "@/sanity/lib/media";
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

  it("4. Sanity image without alt text → INVALID", () => {
    expect(
      validateMediaRefValue(
        {
          source: "sanity",
          sanityImage: { asset: { _ref: "image-abc" }, alt: "" },
        },
        { requirePayload: true },
      ),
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
});
