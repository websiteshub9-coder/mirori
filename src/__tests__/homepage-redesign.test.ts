import { describe, expect, it } from "vitest";

import { getServicePanelDescription, getServicePanelTitle } from "@/lib/content/service-panel";
import { HOMEPAGE_SECTION_TYPES } from "@/sanity/lib/validation";
import { sectionRegistry } from "@/sanity/sections/registry";
import { proposedRoutes } from "@/config/routes";
import { servicePathFromSlug } from "@/lib/content/service-paths";
import {
  devHomepageFixture,
  devServicesFixture,
  devTestimonialsFixture,
} from "@/sanity/fixtures/development";

describe("homepage redesign", () => {
  it("registers brand intro and enquiry section types", () => {
    expect(HOMEPAGE_SECTION_TYPES).toContain("brandIntroSection");
    expect(HOMEPAGE_SECTION_TYPES).toContain("enquirySection");
    expect(sectionRegistry.brandIntroSection.type).toBe("brandIntroSection");
    expect(sectionRegistry.enquirySection.type).toBe("enquirySection");
  });

  it("orders fixture homepage to match live Mirori layout", () => {
    const types = (devHomepageFixture.sections ?? []).map((section) => section._type);
    expect(types[0]).toBe("servicesOverviewSection");
    expect(types).toEqual([
      "servicesOverviewSection",
      "brandIntroSection",
      "experienceOrbitSection",
      "featuredGallerySection",
      "whyChooseSection",
      "testimonialsSection",
      "enquirySection",
    ]);
  });

  it("keeps development testimonials as gated demo content", () => {
    expect(devHomepageFixture.sections?.some((s) => s._type === "testimonialsSection")).toBe(
      true,
    );
    expect(devTestimonialsFixture.length).toBeGreaterThanOrEqual(4);
    expect(devTestimonialsFixture.every((item) => item.featured === true)).toBe(true);
  });

  it("registers the experience orbit section", () => {
    expect(HOMEPAGE_SECTION_TYPES).toContain("experienceOrbitSection");
    expect(sectionRegistry.experienceOrbitSection.type).toBe("experienceOrbitSection");
    const orbit = (devHomepageFixture.sections ?? []).find(
      (section) => section._type === "experienceOrbitSection",
    );
    expect(orbit?.nodes?.length).toBeGreaterThanOrEqual(6);
  });

  it("uses simple panel titles and descriptions", () => {
    const titles = devServicesFixture.map(getServicePanelTitle);
    expect(titles).toEqual([
      "360° Photo Booth",
      "AI Photo Booth",
      "Wedding and Events Photography and Video",
      "Events - Exhibitions - Occasions Hire Equipment",
    ]);
    expect(getServicePanelDescription(devServicesFixture[0]!)).toMatch(/360° videos/i);
  });

  it("maps published services to experience routes for the marquee", () => {
    expect(servicePathFromSlug(devServicesFixture[0]!.slug)).toBe(
      proposedRoutes.experiences.photoBooth360,
    );
    expect(servicePathFromSlug(devServicesFixture[1]!.slug)).toBe(
      proposedRoutes.experiences.aiPhotoBooth,
    );
    expect(servicePathFromSlug(devServicesFixture[2]!.slug)).toBe(
      proposedRoutes.experiences.weddingPhotoVideo,
    );
    expect(servicePathFromSlug(devServicesFixture[3]!.slug)).toBe(
      proposedRoutes.experiences.eventEquipment,
    );
    expect(devServicesFixture.map((s) => s.title)).toEqual([
      "360 Photo Booth Hire",
      "AI Photo Booth Hire",
      "Wedding and Events Photography and Video",
      "Events - Exhibitions - Occasions Hire Equipment",
    ]);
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
