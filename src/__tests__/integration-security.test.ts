import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const handle = vi.hoisted(() => vi.fn(async () => new Response("{}", { status: 200 })));
vi.mock("@/lib/enquiries/handle-enquiry-request", () => ({ handleEnquiryRequest: handle }));

import { POST } from "@/app/api/integrations/enquiries/route";
import { readTextWithLimit } from "@/lib/api/read-body";

const KEY = "current-test-key-0123456789abcdefghij";
const OLD = "previous-test-key-0123456789abcdefghi";
const fetchMock = vi.fn();
const error = vi.spyOn(console, "error").mockImplementation(() => {});

const post = (key?: string, headers: Record<string, string> = {}) =>
  POST(
    new NextRequest("https://mirori.example/api/integrations/enquiries", {
      method: "POST",
      headers: { ...(key ? { authorization: `Bearer ${key}` } : {}), ...headers },
      body: "{}",
    }),
  );

function useLimiter() {
  vi.stubEnv("MIRORI_RATE_LIMIT_URL", "https://limit.example.test/consume");
  vi.stubEnv("MIRORI_RATE_LIMIT_TOKEN", "limiter-token");
}

beforeEach(() => {
  handle.mockClear();
  error.mockClear();
  vi.stubGlobal("fetch", fetchMock.mockReset());
  vi.stubEnv("MIRORI_INTEGRATION_API_KEY", KEY);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("external enquiry API", () => {
  it("accepts the current key and, while rotating, the previous one", async () => {
    expect((await post(KEY)).status).toBe(200);
    expect((await post(OLD)).status).toBe(401);
    vi.stubEnv("MIRORI_INTEGRATION_API_KEY_PREVIOUS", OLD);
    expect((await post(OLD)).status).toBe(200);
  });

  it("answers 401 for missing and wrong keys without repeating or logging them", async () => {
    for (const key of [undefined, "wrong", `${KEY}x`]) {
      const response = await post(key);
      expect(response.status).toBe(401);
      expect(await response.text()).not.toContain("wrong");
    }
    expect(JSON.stringify(error.mock.calls)).not.toContain(KEY);
    expect(handle).not.toHaveBeenCalled();
  });

  it("treats a short key as not configured", async () => {
    vi.stubEnv("MIRORI_INTEGRATION_API_KEY", "short");
    expect((await post("short")).status).toBe(503);
  });

  it("answers 403 when a web page uses the key", async () => {
    expect((await post(KEY, { origin: "https://somewhere.example" })).status).toBe(403);
    expect(handle).not.toHaveBeenCalled();
  });

  it("stays closed in production without a shared rate limiter", async () => {
    vi.stubEnv("NODE_ENV", "production");
    expect((await post(KEY)).status).toBe(503);
    expect(handle).not.toHaveBeenCalled();
  });

  it("follows the limiter's answer and never tells it who is calling", async () => {
    vi.stubEnv("NODE_ENV", "production");
    useLimiter();
    fetchMock.mockResolvedValueOnce(Response.json({ allowed: true }));
    expect((await post(KEY)).status).toBe(200);
    expect(JSON.parse(fetchMock.mock.calls[0]![1].body).key).toMatch(/^[a-f0-9]{64}$/);

    fetchMock.mockResolvedValueOnce(Response.json({ allowed: false, retryAfterSeconds: 42 }));
    const limited = await post(KEY);
    expect(limited.status).toBe(429);
    expect(limited.headers.get("retry-after")).toBe("42");
  });

  it.each([
    ["an error", () => Promise.reject(new Error("down"))],
    ["a server failure", () => Promise.resolve(new Response(null, { status: 500 }))],
    ["an unexpected answer", () => Promise.resolve(Response.json({ hello: 1 }))],
  ])("refuses when the limiter gives %s", async (_label, answer) => {
    useLimiter();
    fetchMock.mockImplementationOnce(answer);
    expect((await post(KEY)).status).toBe(503);
    expect(handle).not.toHaveBeenCalled();
  });
});

describe("request size", () => {
  const body = (text: string) => new Request("https://x.test", { method: "POST", body: text });

  it("reads small bodies whole and stops at the limit, whatever the header says", async () => {
    expect(await readTextWithLimit(body("héllo"), 100)).toBe("héllo");
    expect(await readTextWithLimit(body("a".repeat(101)), 100)).toBeNull();
    expect(await readTextWithLimit(body("a".repeat(100)), 100)).toHaveLength(100);
  });
});
