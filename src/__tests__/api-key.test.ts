import { describe, expect, it } from "vitest";

import { extractBearerToken, isValidApiKey } from "@/lib/security/api-key";

describe("api key helpers", () => {
  it("extracts bearer tokens", () => {
    expect(extractBearerToken("Bearer secret-token")).toBe("secret-token");
    expect(extractBearerToken("Basic abc")).toBeNull();
  });

  it("validates matching keys", () => {
    expect(isValidApiKey("abc123", "abc123")).toBe(true);
    expect(isValidApiKey("abc123", "other")).toBe(false);
    expect(isValidApiKey(null, "abc123")).toBe(false);
  });
});
