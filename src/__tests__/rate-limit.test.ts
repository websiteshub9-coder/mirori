import { afterEach, describe, expect, it, vi } from "vitest";

import {
  __resetMemoryRateLimitStoreForTests,
  checkRateLimit,
} from "@/lib/security/rate-limit";

describe("checkRateLimit", () => {
  afterEach(() => {
    __resetMemoryRateLimitStoreForTests();
    vi.unstubAllEnvs();
  });

  it("allows requests under the limit in development memory mode", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const first = await checkRateLimit({ key: "test:a", limit: 2, windowMs: 60_000 });
    const second = await checkRateLimit({ key: "test:a", limit: 2, windowMs: 60_000 });
    const third = await checkRateLimit({ key: "test:a", limit: 2, windowMs: 60_000 });

    expect(first.success).toBe(true);
    expect(second.success).toBe(true);
    expect(third.success).toBe(false);
  });

  it("fails closed in production without Upstash", async () => {
    vi.stubEnv("NODE_ENV", "production");
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;

    const result = await checkRateLimit({
      key: "test:prod",
      limit: 10,
      windowMs: 60_000,
    });

    expect(result.success).toBe(false);
    expect(result.unavailable).toBe(true);
  });
});
