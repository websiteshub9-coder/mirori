import { afterEach, describe, expect, it, vi } from "vitest";

import {
  comparableFixedPrice,
  equipmentPriceParts,
  equipmentPriceText,
  filterAndSortEquipment,
  filterEquipmentByCategory,
  matchesEquipmentSearch,
  sortEquipment,
} from "@/features/equipment/lib/catalogue-filters";
import { enquiryHrefForEquipment } from "@/features/equipment/lib/enquiry";
import { equipmentCategoryLabel } from "@/features/equipment/lib/category-label";
import { buildEquipmentJsonLd } from "@/features/equipment/lib/equipment-json-ld";
import { resolvePriceLabel } from "@/sanity/lib/media";
import type { EquipmentCardContent, EquipmentDetailContent } from "@/types/content";

const lighting = {
  _id: "cat-lighting",
  title: "Lighting",
  slug: "lighting",
};

const accessories = {
  _id: "cat-accessories",
  title: "Accessories",
  slug: "accessories",
};

const sampleItems: EquipmentCardContent[] = [
  {
    _id: "1",
    title: "Alpha light",
    slug: "alpha-light",
    shortDescription: "Warm uplighting",
    category: lighting,
    featured: true,
    sortOrder: 2,
    pricing: { price: 120, currency: "GBP" },
  },
  {
    _id: "2",
    title: "Beta pack",
    slug: "beta-pack",
    shortDescription: "Guest accessories",
    category: accessories,
    featured: false,
    sortOrder: 1,
    pricing: { priceOnRequest: true },
  },
  {
    _id: "3",
    title: "Gamma stand",
    slug: "gamma-stand",
    shortDescription: "Support stand",
    category: accessories,
    featured: true,
    sortOrder: 3,
    pricing: null,
  },
  {
    _id: "4",
    title: "Delta lamp",
    slug: "delta-lamp",
    shortDescription: "Accent lighting",
    category: lighting,
    featured: false,
    sortOrder: 4,
    pricing: { price: 80, currency: "GBP" },
  },
];

describe("equipment catalogue filtering", () => {
  it("filters by category slug", () => {
    const lightingOnly = filterEquipmentByCategory(sampleItems, "lighting");
    expect(lightingOnly).toHaveLength(2);
    expect(lightingOnly.every((item) => item.category?.slug === "lighting")).toBe(true);
  });

  it("returns all items when category is null", () => {
    expect(filterEquipmentByCategory(sampleItems, null)).toHaveLength(4);
  });

  it("searches name, description and category text", () => {
    expect(matchesEquipmentSearch(sampleItems[0]!, "alpha")).toBe(true);
    expect(matchesEquipmentSearch(sampleItems[1]!, "ACCESSORIES")).toBe(true);
    expect(matchesEquipmentSearch(sampleItems[2]!, "support")).toBe(true);
    expect(matchesEquipmentSearch(sampleItems[0]!, "missing")).toBe(false);
  });

  it("supports empty catalogue and empty category results", () => {
    expect(filterAndSortEquipment({
      items: [],
      categorySlug: null,
      search: "",
      sort: "featured",
    })).toEqual([]);

    expect(
      filterAndSortEquipment({
        items: sampleItems,
        categorySlug: "supplies",
        search: "",
        sort: "featured",
      }),
    ).toEqual([]);
  });

  it("handles missing optional fields without crashing", () => {
    const sparse: EquipmentCardContent = {
      _id: "sparse",
      title: "Sparse item",
      slug: "sparse-item",
    };
    expect(matchesEquipmentSearch(sparse, "sparse")).toBe(true);
    expect(equipmentCategoryLabel(sparse)).toBeNull();
    expect(resolvePriceLabel(sparse.pricing)).toBeNull();
  });
});

describe("equipment sorting", () => {
  it("sorts featured first then by sortOrder", () => {
    const sorted = sortEquipment(sampleItems, "featured");
    expect(sorted.map((item) => item.slug)).toEqual([
      "alpha-light",
      "gamma-stand",
      "beta-pack",
      "delta-lamp",
    ]);
  });

  it("sorts alphabetically", () => {
    expect(sortEquipment(sampleItems, "name-asc").map((i) => i.slug)[0]).toBe("alpha-light");
    expect(sortEquipment(sampleItems, "name-desc").map((i) => i.slug)[0]).toBe("gamma-stand");
  });

  it("sorts by comparable fixed price only and keeps POA/missing after", () => {
    const sorted = sortEquipment(sampleItems, "price-asc");
    expect(sorted.map((item) => item.slug)).toEqual([
      "delta-lamp",
      "alpha-light",
      "beta-pack",
      "gamma-stand",
    ]);
    expect(comparableFixedPrice(sampleItems[1]!)).toBeNull();
    expect(comparableFixedPrice(sampleItems[2]!)).toBeNull();
  });
});

describe("equipment pricing display", () => {
  it("supports fixed, POA, missing and invalid pricing", () => {
    expect(resolvePriceLabel({ price: 99, currency: "GBP" })).toMatch(/£/);
    expect(resolvePriceLabel({ priceOnRequest: true })).toBe("Price on request");
    expect(resolvePriceLabel(null)).toBeNull();
    expect(resolvePriceLabel({})).toBeNull();
    expect(resolvePriceLabel({ price: Number.NaN })).toBeNull();
  });
});

describe("equipment detail helpers", () => {
  it("builds enquiry URLs with safe item params", () => {
    expect(enquiryHrefForEquipment("guest-accessory-pack")).toBe(
      "/contact/?item=guest-accessory-pack",
    );
    expect(enquiryHrefForEquipment("a b")).toBe("/contact/?item=a+b");
  });

  it("omits Offer structured data when pricing is missing", () => {
    const item: EquipmentDetailContent = {
      _id: "1",
      title: "Event lighting kit",
      slug: "event-lighting-kit",
      pricing: null,
    };
    expect(buildEquipmentJsonLd(item).offers).toBeUndefined();
  });

  it("gives price-on-request items no offer at all", () => {
    const item: EquipmentDetailContent = {
      _id: "1",
      title: "Guest accessory pack",
      slug: "guest-accessory-pack",
      pricing: { priceOnRequest: true, priceLabel: "Price on request" },
      availability: "available",
    };
    const jsonLd = buildEquipmentJsonLd(item);
    expect(jsonLd.offers).toBeUndefined();
  });

  it("includes numeric price only for fixed pricing", () => {
    const item: EquipmentDetailContent = {
      _id: "1",
      title: "Fixed price fixture",
      slug: "fixed-price-fixture",
      pricing: { price: 150, currency: "GBP" },
      availability: "available",
    };
    const offers = buildEquipmentJsonLd(item).offers as Record<string, unknown>;
    expect(offers.price).toBe(150);
  });
});

describe("equipment price display", () => {
  it("shows the amount and unit from Sanity", () => {
    const item = { pricing: { priceOnRequest: false, price: 85, currency: "GBP" }, unit: " per day " };
    expect(equipmentPriceParts(item)).toEqual({ amount: "£85", unit: "per day", onRequest: false });
    expect(equipmentPriceText(item)).toBe("£85 per day");
  });

  it("never lets a leftover “Price on request” label hide an amount", () => {
    const pricing = { priceOnRequest: false, price: 85, priceLabel: "Price on request" };
    expect(equipmentPriceParts({ pricing }).amount).toBe("£85");
  });

  it("falls back to Price on request, without a unit", () => {
    for (const pricing of [null, undefined, {}, { priceOnRequest: true, price: 85 }, { priceOnRequest: false, price: null }]) {
      expect(equipmentPriceParts({ pricing, unit: "per day" })).toEqual({
        amount: "Price on request",
        unit: null,
        onRequest: true,
      });
    }
  });
});

describe("shared equipment fixtures", () => {
  afterEach(() => {
    vi.resetModules();
    vi.unstubAllEnvs();
  });

  it("reuses the same equipment records across catalogue helpers", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("MIRORI_USE_DEV_FIXTURES", "true");
    const fixtures = await import("@/sanity/fixtures/development");

    expect(fixtures.shouldUseDevFixtures()).toBe(true);
    expect(fixtures.devEquipmentFixture.length).toBeGreaterThanOrEqual(4);
    expect(fixtures.devEquipmentCategoriesFixture.length).toBeGreaterThanOrEqual(3);

    const lightingKit = fixtures.getDevEquipmentBySlug("event-lighting-kit");
    expect(lightingKit).toBeTruthy();
    expect(lightingKit?.pricing?.price ?? null).toBeNull();
    expect(lightingKit?.relatedEquipment?.some((r) => r.slug === "event-lighting-kit")).toBe(
      false,
    );

    const service = fixtures.getDevServiceBySlug("event-equipment-supplies");
    expect(service?.relatedEquipment?.[0]?._id).toBe(fixtures.devEquipmentFixture[0]?._id);

    // Homepage redesign no longer embeds featuredEquipmentSection; catalogue
    // fixtures still share the same equipment records with service pages.
    expect(fixtures.devEquipmentFixture[0]?._id).toBe("dev-equipment-1");
    expect(fixtures.getDevEquipmentBySlug("event-lighting-kit")?._id).toBe(
      fixtures.devEquipmentFixture[0]?._id,
    );
  });

  it("never enables fixtures in production from MIRORI_USE_DEV_FIXTURES alone", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("MIRORI_USE_DEV_FIXTURES", "true");
    vi.stubEnv("MIRORI_PREVIEW_MODE", undefined);
    const fixtures = await import("@/sanity/fixtures/development");
    expect(fixtures.shouldUseDevFixtures()).toBe(false);
  });

  it("resolves unknown equipment slugs as null", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("MIRORI_USE_DEV_FIXTURES", "true");
    const fixtures = await import("@/sanity/fixtures/development");
    expect(fixtures.getDevEquipmentBySlug("does-not-exist")).toBeNull();
  });
});
