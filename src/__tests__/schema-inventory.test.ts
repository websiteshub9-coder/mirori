import { describe, expect, it } from "vitest";

import { schemaTypes } from "@/sanity/schemas";
import { sectionTypes } from "@/sanity/schemas/sections";
import { HOMEPAGE_SECTION_TYPES } from "@/sanity/lib/validation";

describe("schema inventory", () => {
  it("registers required document types", () => {
    const names = schemaTypes.map((type) => type.name);
    for (const required of [
      "siteSettings",
      "navigation",
      "footer",
      "homepage",
      "service",
      "equipmentCataloguePage",
      "equipmentCategory",
      "equipmentItem",
      "galleryPage",
      "galleryCategory",
      "galleryItem",
      "testimonial",
      "faq",
      "aboutPage",
      "contactPage",
      "reviewsPage",
      "faqPage",
      "blogIndexPage",
      "locationPage",
      "blogPost",
      "blogCategory",
      "legalPage",
      "offer",
    ]) {
      expect(names).toContain(required);
    }
  });

  it("registers reusable objects and media contracts", () => {
    const names = schemaTypes.map((type) => type.name);
    for (const required of [
      "seo",
      "cta",
      "r2Media",
      "mediaRef",
      "polaroidFrame",
      "link",
      "navItem",
      "socialLink",
      "pricingInfo",
      "specificationItem",
      "richText",
      "richTextSimple",
    ]) {
      expect(names).toContain(required);
    }
  });

  it("keeps section schema types aligned with the frontend registry", () => {
    const sectionNames = sectionTypes.map((type) => type.name);
    expect(sectionNames.sort()).toEqual([...HOMEPAGE_SECTION_TYPES].sort());
  });

  it("does not include the Phase 1 sectionPlaceholder type", () => {
    const names = schemaTypes.map((type) => type.name);
    expect(names).not.toContain("sectionPlaceholder");
  });
});
