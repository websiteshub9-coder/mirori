import { describe, expect, it } from "vitest";

import {
  isSingletonType,
  SINGLETON_IDS,
  SINGLETON_TYPES,
} from "@/sanity/lib/singletons";

describe("singleton document handling", () => {
  it("pins stable document IDs for all singletons", () => {
    for (const type of SINGLETON_TYPES) {
      expect(SINGLETON_IDS[type]).toBe(type);
      expect(isSingletonType(type)).toBe(true);
    }
    expect(isSingletonType("service")).toBe(false);
    expect(SINGLETON_TYPES).toContain("footer");
    expect(SINGLETON_TYPES).toContain("contactPage");
    expect(SINGLETON_TYPES).toContain("equipmentCataloguePage");
    expect(SINGLETON_TYPES).toContain("galleryPage");
    expect(SINGLETON_TYPES).toContain("reviewsPage");
    expect(SINGLETON_TYPES).toContain("faqPage");
    expect(SINGLETON_TYPES).toContain("blogIndexPage");
  });
});
