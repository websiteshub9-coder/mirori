import { describe, expect, it } from "vitest";

import { proposedRoutes } from "@/config/routes";

describe("navigation polish contracts", () => {
  it("keeps core public routes defined without href placeholders", () => {
    const routes = [
      proposedRoutes.home,
      proposedRoutes.gallery,
      proposedRoutes.equipment,
      proposedRoutes.about,
      proposedRoutes.contact,
      proposedRoutes.blog,
      proposedRoutes.reviews,
      proposedRoutes.faq,
      proposedRoutes.privacy,
      proposedRoutes.cookies,
      proposedRoutes.experiences.photoBooth360,
      proposedRoutes.experiences.aiPhotoBooth,
      proposedRoutes.locations.london,
      proposedRoutes.locations.manchester,
      proposedRoutes.locations.ukWide,
    ];

    for (const route of routes) {
      expect(route).toBeTruthy();
      expect(route).not.toBe("#");
      expect(route.startsWith("/")).toBe(true);
    }
  });

  it("documents that experiences and locations lack index routes", () => {
    // Breadcrumbs fall back to home until dedicated index pages exist.
    expect(proposedRoutes).not.toHaveProperty("experiencesIndex");
    expect(proposedRoutes.locations).not.toHaveProperty("index");
  });
});
