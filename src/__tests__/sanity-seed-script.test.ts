import { readFileSync } from "fs";
import { resolve } from "path";
import { describe, expect, it } from "vitest";

describe("sanity seed script", () => {
  const source = readFileSync(resolve("scripts/seed-sanity.mjs"), "utf8");

  it("supports dry-run and never deletes documents", () => {
    expect(source).toContain("--dry-run");
    expect(source).toContain("SANITY_API_WRITE_TOKEN");
    expect(source).not.toMatch(/\.delete\(/);
    expect(source).not.toMatch(/client\.delete/);
  });

  it("creates a fully populated homepage singleton id", () => {
    expect(source).toContain('_id: IDS.homepage');
    expect(source).toContain("Mirori Homepage");
    expect(source).toContain("heroSection");
    expect(source).toContain("servicesOverviewSection");
    expect(source).toContain("brandIntroSection");
    expect(source).toContain("experienceOrbitSection");
    expect(source).toContain("featuredGallerySection");
    expect(source).toContain("testimonialsSection");
    expect(source).toContain("enquirySection");
    const servicesIdx = source.indexOf('_type: "servicesOverviewSection"');
    const brandIdx = source.indexOf('_type: "brandIntroSection"');
    expect(servicesIdx).toBeGreaterThan(-1);
    expect(brandIdx).toBeGreaterThan(servicesIdx);
    expect(source).toContain("visible: false");
  });

  it("seeds editable approved demo testimonials and keeps blog demos unpublished", () => {
    expect(source).toContain("testimonial-demo-sophie");
    expect(source).toContain("drafts.blog-post-fixture-planning");
    expect(source).toContain('approvalStatus: "approved"');
    expect(source).toContain("testimonials/sophie.jpg");
    expect(source).toContain("weakRef(IDS.testimonials.t1");
  });

  it("uploads local fixture images into Sanity assets", () => {
    expect(source).toContain("client.assets.upload");
    expect(source).toContain("public/images/fixtures");
    expect(source).toContain('source: "sanity"');
  });
});
