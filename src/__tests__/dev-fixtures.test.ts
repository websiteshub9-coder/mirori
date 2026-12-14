import { afterEach, describe, expect, it, vi } from "vitest";

describe("development fixtures gate", () => {
  afterEach(() => {
    vi.resetModules();
    vi.unstubAllEnvs();
  });

  it("never enables fixtures from MIRORI_USE_DEV_FIXTURES alone outside development", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("MIRORI_USE_DEV_FIXTURES", "true");
    vi.stubEnv("MIRORI_PREVIEW_MODE", undefined);
    const fixtures = await import("@/sanity/fixtures/development");
    expect(fixtures.shouldUseDevFixtures()).toBe(false);
  });

  it("enables fixtures only in development with the flag", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("MIRORI_USE_DEV_FIXTURES", "true");
    const fixtures = await import("@/sanity/fixtures/development");
    expect(fixtures.shouldUseDevFixtures()).toBe(true);
    expect(fixtures.devServicesFixture[0]?.pricing).toBeNull();
  });
});
