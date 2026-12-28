import { afterEach, describe, expect, it, vi } from "vitest";

import {
  CANONICAL_SERVICE_SLUGS,
  enquiryHrefForService,
  isCanonicalServiceSlug,
} from "@/features/services/lib/service-slugs";
import { buildServiceJsonLd } from "@/features/services/lib/service-json-ld";
import { resolvePriceLabel } from "@/sanity/lib/media";
import type { ServiceDetailContent } from "@/types/content";

describe("service page helpers", () => {
  it("recognises the four canonical experience slugs", () => {
    expect(CANONICAL_SERVICE_SLUGS).toHaveLength(4);
    expect(isCanonicalServiceSlug("360-photo-booth-hire")).toBe(true);
    expect(isCanonicalServiceSlug("unknown")).toBe(false);
  });

  it("builds enquiry links with a safe service query param", () => {
    expect(enquiryHrefForService("ai-photo-booth-hire")).toBe(
      "/contact/?service=ai-photo-booth-hire",
    );
  });

  it("hides fabricated prices and supports price-on-request", () => {
    expect(resolvePriceLabel(null)).toBeNull();
    expect(resolvePriceLabel({})).toBeNull();
    expect(resolvePriceLabel({ priceOnRequest: true })).toBe("Price on request");
    expect(resolvePriceLabel({ priceLabel: "From £399" })).toBe("From £399");
    expect(resolvePriceLabel({ price: 399, priceLabel: "From £399" })).toBe("From £399");
    expect(resolvePriceLabel({ price: 1250 })).toBe("£1,250");
    expect(resolvePriceLabel({ price: 12.5 })).toBe("£12.50");
  });

  it("only includes offers in JSON-LD when a real price is published", () => {
    const withoutPrice: ServiceDetailContent = {
      _id: "1",
      title: "360 Photo Booth Hire",
      slug: "360-photo-booth-hire",
      shortDescription: "Immersive booths",
      pricing: null,
    };
    const withPoa: ServiceDetailContent = {
      ...withoutPrice,
      pricing: { priceOnRequest: true, priceLabel: "Price on request" },
    };

    expect(buildServiceJsonLd(withoutPrice).offers).toBeUndefined();
    expect(buildServiceJsonLd(withPoa).offers).toBeUndefined();

    const fixed = buildServiceJsonLd({ ...withoutPrice, pricing: { price: 450, currency: "GBP" } });
    expect(fixed.offers).toMatchObject({ "@type": "Offer", price: 450, priceCurrency: "GBP" });
    expect(fixed.offers).not.toHaveProperty("availability");

    const starting = buildServiceJsonLd({
      ...withoutPrice,
      pricing: { price: 450, priceLabel: "From £450" },
    });
    expect(starting.offers).not.toHaveProperty("price");
    expect(starting.offers).toMatchObject({ priceSpecification: { minPrice: 450 } });
  });
});

describe("service fixtures", () => {
  afterEach(() => {
    vi.resetModules();
    vi.unstubAllEnvs();
  });

  it("provides detail fixtures for all four services without invented numeric prices", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("MIRORI_USE_DEV_FIXTURES", "true");
    const fixtures = await import("@/sanity/fixtures/development");

    for (const slug of CANONICAL_SERVICE_SLUGS) {
      const service = fixtures.getDevServiceBySlug(slug);
      expect(service).toBeTruthy();
      expect(service?.pricing?.price ?? null).toBeNull();
      expect(service?.features?.length).toBeGreaterThan(0);
    }

    const equipment = fixtures.getDevServiceBySlug("event-equipment-supplies");
    expect(equipment?.relatedEquipment?.length).toBeGreaterThan(0);
    expect(equipment?.pricing?.priceOnRequest).toBe(true);
  });

  it("does not expose fixtures from MIRORI_USE_DEV_FIXTURES alone outside development", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("MIRORI_USE_DEV_FIXTURES", "true");
    vi.stubEnv("MIRORI_PREVIEW_MODE", undefined);
    const fixtures = await import("@/sanity/fixtures/development");
    expect(fixtures.shouldUseDevFixtures()).toBe(false);
  });
});
