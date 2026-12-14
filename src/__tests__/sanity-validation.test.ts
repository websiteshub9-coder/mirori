import { describe, expect, it } from "vitest";

import {
  HOMEPAGE_SECTION_TYPES,
  isHomepageSectionType,
  isValidAbsoluteUrl,
  isValidEmail,
  isValidHref,
  isValidInternalPath,
  isValidPhone,
  isValidSlug,
  validateCanonicalPath,
  validatePricing,
} from "@/sanity/lib/validation";

describe("sanity validation helpers", () => {
  it("validates emails", () => {
    expect(isValidEmail("hello@mirori.co.uk")).toBe(true);
    expect(isValidEmail("not-an-email")).toBe(false);
    expect(isValidEmail("")).toBe(false);
  });

  it("validates phone numbers", () => {
    expect(isValidPhone("+44 7700 900123")).toBe(true);
    expect(isValidPhone("020 7946 0000")).toBe(true);
    expect(isValidPhone("abc")).toBe(false);
  });

  it("validates hrefs and paths", () => {
    expect(isValidInternalPath("/contact/")).toBe(true);
    expect(isValidInternalPath("contact")).toBe(false);
    expect(isValidAbsoluteUrl("https://mirori.co.uk")).toBe(true);
    expect(isValidHref("/about/")).toBe(true);
    expect(isValidHref("https://example.com")).toBe(true);
    expect(isValidHref("notaurl")).toBe(false);
  });

  it("validates slugs", () => {
    expect(isValidSlug("360-photo-booth-hire")).toBe(true);
    expect(isValidSlug("Bad Slug")).toBe(false);
  });

  it("validates pricing rules", () => {
    expect(validatePricing({ priceOnRequest: true, price: 100 })).toBeTypeOf("string");
    expect(validatePricing({ priceOnRequest: true })).toBe(true);
    expect(validatePricing({ price: 250, priceLabel: "From £250" })).toBe(true);
    expect(validatePricing({ price: -1 })).toBeTypeOf("string");
    expect(validatePricing({})).toBe(true);
  });

  it("validates canonical paths", () => {
    expect(validateCanonicalPath("/about/")).toBe(true);
    expect(validateCanonicalPath("about")).toBeTypeOf("string");
    expect(validateCanonicalPath(null)).toBe(true);
  });

  it("lists homepage section types as a closed set", () => {
    expect(HOMEPAGE_SECTION_TYPES).toContain("heroSection");
    expect(HOMEPAGE_SECTION_TYPES).toContain("ctaBannerSection");
    expect(isHomepageSectionType("heroSection")).toBe(true);
    expect(isHomepageSectionType("sectionPlaceholder")).toBe(false);
    expect(isHomepageSectionType("evil<script>")).toBe(false);
  });
});
