import { afterEach, describe, expect, it, vi } from "vitest";

describe("sanity env helpers", () => {
  afterEach(() => {
    vi.resetModules();
    vi.unstubAllEnvs();
  });

  it("reports unconfigured when project id is missing", async () => {
    vi.stubEnv("NEXT_PUBLIC_SANITY_PROJECT_ID", "");
    const env = await import("@/sanity/env");
    expect(env.isSanityConfigured()).toBe(false);
    expect(() => env.assertSanityConfigured()).toThrow(/not configured/i);
  });

  it("reports configured when project id is present", async () => {
    vi.stubEnv("NEXT_PUBLIC_SANITY_PROJECT_ID", "abc123");
    vi.stubEnv("NEXT_PUBLIC_SANITY_DATASET", "production");
    const env = await import("@/sanity/env");
    expect(env.isSanityConfigured()).toBe(true);
    expect(env.projectId).toBe("abc123");
  });

  it("keeps tokens server-only", async () => {
    vi.stubEnv("SANITY_API_READ_TOKEN", "read-token");
    vi.stubEnv("SANITY_API_WRITE_TOKEN", "write-token");
    const env = await import("@/sanity/env");
    expect(env.getSanityReadToken()).toBe("read-token");
    expect(env.getSanityWriteToken()).toBe("write-token");
  });
});
