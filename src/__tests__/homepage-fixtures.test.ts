import { afterEach, describe, expect, it, vi } from "vitest";

describe("homepage fixture isolation", () => {
  afterEach(() => {
    vi.resetModules();
    vi.unstubAllEnvs();
  });

  it("does not enable fixtures in production from MIRORI_USE_DEV_FIXTURES alone", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("MIRORI_USE_DEV_FIXTURES", "true");
    vi.stubEnv("MIRORI_PREVIEW_MODE", undefined);
    const fixtures = await import("@/sanity/fixtures/development");
    expect(fixtures.shouldUseDevFixtures()).toBe(false);
  });

  it("enables fixtures in production when MIRORI_PREVIEW_MODE=true", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("MIRORI_PREVIEW_MODE", "true");
    const fixtures = await import("@/sanity/fixtures/development");
    expect(fixtures.shouldUseDevFixtures()).toBe(true);
  });

  it("provides a complete homepage fixture without invented prices", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("MIRORI_USE_DEV_FIXTURES", "true");
    const fixtures = await import("@/sanity/fixtures/development");
    expect(fixtures.shouldUseDevFixtures()).toBe(true);

    const types = fixtures.devHomepageFixture.sections?.map((section) => section._type) ?? [];
    expect(types).toEqual([
      "servicesOverviewSection",
      "brandIntroSection",
      "experienceOrbitSection",
      "featuredGallerySection",
      "whyChooseSection",
      "testimonialsSection",
      "enquirySection",
    ]);
    expect(fixtures.devTestimonialsFixture.length).toBeGreaterThanOrEqual(4);

    const services = fixtures.devHomepageFixture.sections?.find(
      (section) => section._type === "servicesOverviewSection",
    );
    expect(services?.services?.length).toBe(4);
    expect(fixtures.devServicesFixture.every((service) => service.pricing == null)).toBe(true);
  });
});
