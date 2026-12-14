import { describe, expect, it } from "vitest";

import { getServicePanelDescription, getServicePanelTitle } from "@/lib/content/service-panel";
import { HOMEPAGE_SECTION_TYPES } from "@/sanity/lib/validation";
import { sectionRegistry } from "@/sanity/sections/registry";
import { proposedRoutes } from "@/config/routes";
import { servicePathFromSlug } from "@/lib/content/service-paths";
import { devHomepageFixture, devServicesFixture } from "@/sanity/fixtures/development";

describe("homepage redesign", () => {
  it("registers brand intro and enquiry section types", () => {
    expect(HOMEPAGE_SECTION_TYPES).toContain("brandIntroSection");
    expect(HOMEPAGE_SECTION_TYPES).toContain("enquirySection");
    expect(sectionRegistry.brandIntroSection.type).toBe("brandIntroSection");
    expect(sectionRegistry.enquirySection.type).toBe("enquirySection");
  });

  it("orders fixture homepage around panels, intro, gallery, benefits and enquiry", () => {
    const types = (devHomepageFixture.sections ?? []).map((section) => section._type);
    expect(types[0]).toBe("servicesOverviewSection");
    expect(types).toEqual([
      "servicesOverviewSection",
      "brandIntroSection",
      "featuredGallerySection",
      "whyChooseSection",
      "enquirySection",
    ]);
  });

  it("uses simple panel titles and descriptions", () => {
    const titles = devServicesFixture.map(getServicePanelTitle);
    expect(titles).toEqual([
      "360° Photo Booth",
      "AI Photo Booth",
      "Wedding Photography",
      "Event Equipment",
    ]);
    expect(getServicePanelDescription(devServicesFixture[0]!)).toMatch(/360° videos/i);
  });

  it("keeps canonical service destinations", () => {
    expect(servicePathFromSlug("360-photo-booth-hire")).toBe(
      proposedRoutes.experiences.photoBooth360,
    );
    expect(servicePathFromSlug("ai-photo-booth-hire")).toBe(
      proposedRoutes.experiences.aiPhotoBooth,
    );
    expect(servicePathFromSlug("wedding-event-photography")).toBe(
      proposedRoutes.experiences.weddingPhotoVideo,
    );
    expect(servicePathFromSlug("event-equipment-supplies")).toBe(
      proposedRoutes.experiences.eventEquipment,
    );
  });
});
