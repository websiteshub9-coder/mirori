import { afterEach, describe, expect, it, vi } from "vitest";

describe("sanityFetch", () => {
  afterEach(() => {
    vi.resetModules();
    vi.unstubAllEnvs();
  });

  it("returns null when Sanity is not configured", async () => {
    vi.stubEnv("NEXT_PUBLIC_SANITY_PROJECT_ID", "");
    const { sanityFetch } = await import("@/sanity/client");
    const result = await sanityFetch({ query: `*[_type == "service"]` });
    expect(result).toBeNull();
  });

  it("does not invent production content when preview client lacks a token", async () => {
    vi.stubEnv("NEXT_PUBLIC_SANITY_PROJECT_ID", "abc123");
    vi.stubEnv("SANITY_API_READ_TOKEN", "");
    const { getSanityPreviewClient, sanityFetch } = await import("@/sanity/client");
    expect(getSanityPreviewClient()).toBeNull();
    const result = await sanityFetch({
      query: `*[_type == "service"]`,
      preview: true,
    });
    expect(result).toBeNull();
  });
});
