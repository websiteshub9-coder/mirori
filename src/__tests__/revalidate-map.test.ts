import { describe, expect, it } from "vitest";

import { planRevalidation } from "@/lib/sanity/revalidate-map";
import { contentTags } from "@/sanity/queries";

describe("planRevalidation", () => {
  it("maps homepage updates to homepage tag and home path", () => {
    const plan = planRevalidation({ _type: "homepage" });
    expect(plan.tags).toContain(contentTags.homepage);
    expect(plan.paths).toContain("/");
  });

  it("scopes service updates by slug", () => {
    const plan = planRevalidation({
      _type: "service",
      slug: { current: "360-photo-booth-hire" },
    });
    expect(plan.tags).toContain(contentTags.services);
    expect(plan.tags).toContain("service:360-photo-booth-hire");
    expect(plan.paths.some((path) => path.includes("360-photo-booth-hire"))).toBe(
      true,
    );
  });

  it("revalidates gallery items onto gallery + homepage without full-site blast", () => {
    const gallery = planRevalidation({ _type: "galleryItem" });
    expect(gallery.tags).toEqual(
      expect.arrayContaining([contentTags.gallery, contentTags.homepage]),
    );
    expect(gallery.paths).toEqual(expect.arrayContaining(["/gallery/", "/"]));

    const testimonial = planRevalidation({ _type: "testimonial" });
    expect(testimonial.tags).toEqual([contentTags.testimonials]);
  });

  it("falls back to all content tags when type is missing", () => {
    const plan = planRevalidation({});
    expect(plan.tags).toEqual(expect.arrayContaining(Object.values(contentTags)));
  });
});
