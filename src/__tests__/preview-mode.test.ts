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

  it("allows in-memory rate limiting under preview mode without Upstash", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("MIRORI_PREVIEW_MODE", "true");
    vi.stubEnv("UPSTASH_REDIS_REST_URL", undefined);
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", undefined);
    const rateLimit = await import("@/lib/security/rate-limit");
    rateLimit.__resetMemoryRateLimitStoreForTests();
    const result = await rateLimit.checkRateLimit({
      key: "preview-test",
      limit: 5,
      windowMs: 60_000,
    });
    expect(result.success).toBe(true);
    expect(result.unavailable).toBeUndefined();
  });

  it("still fails closed for production rate limits without preview mode", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("MIRORI_PREVIEW_MODE", undefined);
    vi.stubEnv("UPSTASH_REDIS_REST_URL", undefined);
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", undefined);
    const rateLimit = await import("@/lib/security/rate-limit");
    const result = await rateLimit.checkRateLimit({
      key: "prod-test",
      limit: 5,
      windowMs: 60_000,
    });
    expect(result.success).toBe(false);
    expect(result.unavailable).toBe(true);
  });
});
