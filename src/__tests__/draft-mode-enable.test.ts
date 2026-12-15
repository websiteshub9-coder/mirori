import { afterEach, describe, expect, it, vi } from "vitest";

describe("draft-mode enable route", () => {
  afterEach(() => {
    vi.resetModules();
    vi.unstubAllEnvs();
  });

  it("refuses when Sanity is not configured", async () => {
    vi.stubEnv("NEXT_PUBLIC_SANITY_PROJECT_ID", "");
    vi.stubEnv("SANITY_API_READ_TOKEN", "");
    const { GET } = await import("@/app/api/draft-mode/enable/route");
    const response = await GET(new Request("http://localhost:3000/api/draft-mode/enable"));
    expect(response.status).toBe(503);
    const json = await response.json();
    expect(json.error.code).toBe("sanity_not_configured");
  });

  it("refuses when read token is missing", async () => {
    vi.stubEnv("NEXT_PUBLIC_SANITY_PROJECT_ID", "cvubs1pr");
    vi.stubEnv("NEXT_PUBLIC_SANITY_DATASET", "production");
    vi.stubEnv("SANITY_API_READ_TOKEN", "");
    const { GET } = await import("@/app/api/draft-mode/enable/route");
    const response = await GET(new Request("http://localhost:3000/api/draft-mode/enable"));
    expect(response.status).toBe(503);
    const json = await response.json();
    expect(json.error.code).toBe("missing_read_token");
  });
});
