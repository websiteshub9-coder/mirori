import { afterEach, describe, expect, it, vi } from "vitest";

import {
  __resetCooldownsForTests,
  releaseCooldown,
  startCooldown,
} from "@/lib/security/rate-limit";

describe("submission cooldown", () => {
  const options = { key: "test:a", limit: 2, windowMs: 60_000 };

  afterEach(() => {
    __resetCooldownsForTests();
    vi.useRealTimers();
  });

  it("allows submissions up to the limit, then asks for a pause", () => {
    vi.useFakeTimers();
    expect(startCooldown(options).allowed).toBe(true);
    expect(startCooldown(options).allowed).toBe(true);
    expect(startCooldown(options)).toEqual({ allowed: false, retryAfterSeconds: 60 });
    expect(startCooldown({ ...options, key: "test:b" }).allowed).toBe(true);

    vi.advanceTimersByTime(60_000);
    expect(startCooldown(options).allowed).toBe(true);
  });

  it("gives a failed submission back", () => {
    const single = { ...options, limit: 1 };
    startCooldown(single);
    releaseCooldown(single.key);
    expect(startCooldown(single).allowed).toBe(true);
  });
});
