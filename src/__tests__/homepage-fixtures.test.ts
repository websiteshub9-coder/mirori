import { afterEach, describe, expect, it, vi } from "vitest";

describe("homepage fixture isolation", () => {
  afterEach(() => {
    vi.resetModules();
    vi.unstubAllEnvs();
  });

  it("does not enable fixtures in production even if the flag is set", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("MIRORI_USE_DEV_FIXTURES", "true");
    const fixtures = await import("@/sanity/fixtures/development");
    expect(fixtures.shouldUseDevFixtures()).toBe(false);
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
      "featuredGallerySection",
      "whyChooseSection",
      "enquirySection",
    ]);

    const services = fixtures.devHomepageFixture.sections?.find(
      (section) => section._type === "servicesOverviewSection",
    );
    expect(services?.services?.length).toBe(4);
    expect(fixtures.devServicesFixture.every((service) => service.pricing == null)).toBe(true);
  });
});
