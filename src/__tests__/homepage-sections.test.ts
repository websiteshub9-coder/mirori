import { describe, expect, it } from "vitest";

import { resolveHomepageSections } from "@/features/homepage/resolve-section-data";
import {
  canonicalizeHomepageSectionOrder,
  selectRenderableSections,
} from "@/sanity/sections/registry";
import { servicePathFromSlug } from "@/lib/content/service-paths";
import { proposedRoutes } from "@/config/routes";
import type { HomepageSectionContent } from "@/types/content";

describe("homepage section rendering helpers", () => {
  it("maps known service slugs to experience routes", () => {
    expect(servicePathFromSlug("360-photo-booth-hire")).toBe(
      proposedRoutes.experiences.photoBooth360,
    );
    expect(servicePathFromSlug("ai-photo-booth-hire")).toBe(
      proposedRoutes.experiences.aiPhotoBooth,
    );
    expect(servicePathFromSlug("unknown-service")).toBe("/experiences/unknown-service/");
  });

  it("skips hidden sections before resolve", () => {
    const sections = [
      {
        _type: "heroSection",
        _key: "1",
        visible: true,
        heading: "Visible",
      },
      {
        _type: "ctaBannerSection",
        _key: "2",
        visible: false,
        heading: "Hidden",
      },
    ] as HomepageSectionContent[];

    expect(selectRenderableSections(sections)).toHaveLength(1);
  });

  it("resolves visible sections and drops empty catalogue sections", async () => {
    const sections = [
      {
        _type: "heroSection",
        _key: "hero",
        visible: true,
        heading: "Hello",
        supportingText: "Welcome",
      },
      {
        _type: "servicesOverviewSection",
        _key: "services",
        visible: true,
        heading: "Services",
        services: [],
      },
      {
        _type: "ctaBannerSection",
        _key: "cta",
        visible: true,
        heading: "Enquire",
        cta: { label: "Get a Quote", href: "/contact/", style: "primary" },
      },
    ] as HomepageSectionContent[];

    const resolved = await resolveHomepageSections(sections, {
      useFixtures: false,
      preview: false,
    });

    expect(resolved.map((entry) => entry.type)).toEqual([
      "heroSection",
      "ctaBannerSection",
    ]);
  });

  it("canonicalizes load order before resolve when Studio order is wrong", async () => {
    const sections = [
      {
        _type: "brandIntroSection",
        _key: "intro",
        visible: true,
        heading: "Premium Event Experiences",
      },
      {
        _type: "servicesOverviewSection",
        _key: "services",
        visible: true,
        heading: "Services",
        services: [
          {
            _id: "1",
            title: "360 Photo Booth Hire",
            slug: "360-photo-booth-hire",
            shortDescription: "Immersive booths",
            pricing: null,
          },
        ],
      },
    ] as HomepageSectionContent[];

    const ordered = canonicalizeHomepageSectionOrder(selectRenderableSections(sections));
    const resolved = await resolveHomepageSections(ordered, { useFixtures: false });
    expect(resolved.map((entry) => entry.type)).toEqual([
      "servicesOverviewSection",
      "brandIntroSection",
    ]);
  });

  it("keeps service cards when provided on the section", async () => {
    const sections = [
      {
        _type: "servicesOverviewSection",
        _key: "services",
        visible: true,
        heading: "Services",
        services: [
          {
            _id: "1",
            title: "360 Photo Booth Hire",
            slug: "360-photo-booth-hire",
            shortDescription: "Immersive booths",
            pricing: null,
          },
        ],
      },
    ] as HomepageSectionContent[];

    const resolved = await resolveHomepageSections(sections, { useFixtures: false });
    expect(resolved).toHaveLength(1);
    if (resolved[0]?.type === "servicesOverviewSection") {
      expect(resolved[0].services[0]?.title).toBe("360 Photo Booth Hire");
      expect(resolved[0].services[0]?.pricing).toBeNull();
    }
  });
});
