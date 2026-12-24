import { afterEach, describe, expect, it, vi } from "vitest";

describe("MIRORI_PREVIEW_MODE", () => {
  afterEach(() => {
    vi.resetModules();
    vi.unstubAllEnvs();
  });

  it("is disabled by default", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("MIRORI_PREVIEW_MODE", undefined);
    const preview = await import("@/lib/runtime/preview-mode");
    const fixtures = await import("@/sanity/fixtures/development");
    expect(preview.isMiroriPreviewMode()).toBe(false);
    expect(fixtures.shouldUseDevFixtures()).toBe(false);
  });

  it("does not enable fixtures from MIRORI_USE_DEV_FIXTURES alone in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("MIRORI_USE_DEV_FIXTURES", "true");
    vi.stubEnv("MIRORI_PREVIEW_MODE", undefined);
    const fixtures = await import("@/sanity/fixtures/development");
    expect(fixtures.shouldUseDevFixtures()).toBe(false);
  });

  it("enables fixtures in production when MIRORI_PREVIEW_MODE=true", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("MIRORI_PREVIEW_MODE", "true");
    const preview = await import("@/lib/runtime/preview-mode");
    const fixtures = await import("@/sanity/fixtures/development");
    expect(preview.isMiroriPreviewMode()).toBe(true);
    expect(fixtures.shouldUseDevFixtures()).toBe(true);
  });
});
