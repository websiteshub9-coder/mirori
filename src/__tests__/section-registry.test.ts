import { describe, expect, it } from "vitest";

import { HOMEPAGE_SECTION_TYPES } from "@/sanity/lib/validation";
import {
  getRegisteredSectionTypes,
  isRegisteredSectionType,
  sectionRegistry,
  selectRenderableSections,
} from "@/sanity/sections/registry";
import type { HomepageSectionContent } from "@/types/content";

describe("section registry", () => {
  it("registers every homepage section type exactly once", () => {
    const registered = getRegisteredSectionTypes();
    expect(registered).toEqual([...HOMEPAGE_SECTION_TYPES]);
    for (const type of HOMEPAGE_SECTION_TYPES) {
      expect(sectionRegistry[type].type).toBe(type);
      expect(isRegisteredSectionType(type)).toBe(true);
    }
  });

  it("filters hidden and unknown sections", () => {
    const sections = [
      {
        _type: "heroSection",
        _key: "1",
        visible: true,
        heading: "Visible hero",
      },
      {
        _type: "heroSection",
        _key: "2",
        visible: false,
        heading: "Hidden hero",
      },
      {
        _type: "notARealSection",
        _key: "3",
        visible: true,
        heading: "Unknown",
      },
    ] as HomepageSectionContent[];

    const renderable = selectRenderableSections(sections);
    expect(renderable).toHaveLength(1);
    expect(renderable[0]?.heading).toBe("Visible hero");
  });

  it("handles empty input", () => {
    expect(selectRenderableSections(null)).toEqual([]);
    expect(selectRenderableSections(undefined)).toEqual([]);
    expect(selectRenderableSections([])).toEqual([]);
  });
});
