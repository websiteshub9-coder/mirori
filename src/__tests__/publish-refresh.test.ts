import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const revalidateTag = vi.hoisted(() => vi.fn());
const revalidatePath = vi.hoisted(() => vi.fn());
const sanityFetch = vi.hoisted(() => vi.fn());
vi.mock("next/cache", () => ({ revalidateTag, revalidatePath }));
vi.mock("@/sanity/client", () => ({ getSanityClient: () => ({ fetch: sanityFetch }) }));

import { NextRequest } from "next/server";

import { POST as studioRefresh } from "@/app/api/studio/revalidate/route";
import { POST as webhook } from "@/app/api/webhooks/sanity/route";
import { __resetCooldownsForTests } from "@/lib/security/rate-limit";

const SECRET = "webhook-secret-value";
const logs = [
  vi.spyOn(console, "info").mockImplementation(() => {}),
  vi.spyOn(console, "warn").mockImplementation(() => {}),
  vi.spyOn(console, "error").mockImplementation(() => {}),
];
const refreshedTags = () => revalidateTag.mock.calls.map(([tag]) => tag);

function post(path: string, body: unknown, headers: Record<string, string> = {}) {
  return new NextRequest(`https://example.com${path}`, {
    method: "POST",
    headers,
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

beforeEach(() => {
  __resetCooldownsForTests();
  vi.stubEnv("SANITY_REVALIDATE_SECRET", SECRET);
  for (const mock of [revalidateTag, revalidatePath, sanityFetch, ...logs]) mock.mockClear();
});

afterEach(() => vi.unstubAllEnvs());

describe("Sanity webhook", () => {
  const url = "/api/webhooks/sanity";
  const header = { "x-sanity-webhook-secret": SECRET };

  it("expires the cached content at once for a published document", async () => {
    const response = await webhook(post(url, { _type: "testimonial", _id: "t1" }, header));
    expect(response.status).toBe(200);
    expect(refreshedTags()).toEqual(["testimonials", "homepage", "services"]);
    for (const [, profile] of revalidateTag.mock.calls) expect(profile).toEqual({ expire: 0 });
  });

  it("accepts the signature Sanity sends for its own Secret field", async () => {
    const body = JSON.stringify({ _type: "faq", _id: "f1" });
    const time = Date.now();
    const signature = createHmac("sha256", SECRET).update(`${time}.${body}`).digest("base64url");
    const good = { "sanity-webhook-signature": `t=${time},v1=${signature}` };
    expect((await webhook(post(url, body, good))).status).toBe(200);

    const bad = { "sanity-webhook-signature": `t=${time},v1=${signature.slice(0, -2)}AA` };
    expect((await webhook(post(url, body, bad))).status).toBe(401);
  });

  it.each([
    ["no credentials", {}],
    ["a wrong secret", { "x-sanity-webhook-secret": "wrong" }],
  ])("rejects a call with %s and logs no secret", async (_label, headers) => {
    const response = await webhook(post(url, { _type: "homepage" }, headers));
    expect(response.status).toBe(401);
    expect(revalidateTag).not.toHaveBeenCalled();
    const logged = JSON.stringify(logs.map((log) => log.mock.calls));
    expect(logged).toContain("rejected");
    expect(logged).not.toContain(SECRET);
    expect(logged).not.toContain('"wrong"');
  });

  it("fails clearly when the server has no secret", async () => {
    vi.stubEnv("SANITY_REVALIDATE_SECRET", "");
    expect((await webhook(post(url, { _type: "homepage" }, header))).status).toBe(503);
  });

  it.each([
    ["broken JSON", "{nope"],
    ["an empty body", ""],
    ["null", "null"],
    ["no _type", { _id: "x" }],
  ])("answers 400 for %s", async (_label, body) => {
    expect((await webhook(post(url, body, header))).status).toBe(400);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it.each([
    ["an upload", { _type: "sanity.imageAsset", _id: "image-1" }],
    ["a draft", { _type: "homepage", _id: "drafts.homepage" }],
  ])("ignores %s", async (_label, body) => {
    const response = await webhook(post(url, body, header));
    expect((await response.json()).data.ignored).toBe(true);
    expect(revalidateTag).not.toHaveBeenCalled();
  });
});

describe("Studio refresh after publishing", () => {
  const url = "/api/studio/revalidate";
  const recent = () => new Date().toISOString();

  it("refreshes a document that Sanity confirms was just published", async () => {
    sanityFetch.mockResolvedValue({ _type: "blogPost", _updatedAt: recent(), slug: "hello" });
    const response = await studioRefresh(post(url, { id: "abc", type: "blogPost" }));
    expect(response.status).toBe(200);
    expect(refreshedTags()).toEqual(["blog", "blog:hello"]);
    expect(revalidatePath).toHaveBeenCalledWith("/blog/hello/");
  });

  it("refreshes after a document is unpublished or deleted", async () => {
    sanityFetch.mockResolvedValue(null);
    const response = await studioRefresh(post(url, { id: "abc", type: "galleryItem" }));
    expect((await response.json()).data.removed).toBe(true);
    expect(refreshedTags()).toContain("gallery");
  });

  it("does not trust the caller about what changed", async () => {
    sanityFetch.mockResolvedValue({ _type: "faq", _updatedAt: "2020-01-01T00:00:00Z" });
    expect((await studioRefresh(post(url, { id: "abc", type: "faq" }))).status).toBe(409);
    for (const body of [
      { id: "drafts.abc", type: "faq" },
      { id: "abc", type: "sanity.imageAsset" },
      { id: 'x"] | *[', type: "faq" },
      {},
      "nope",
    ]) {
      expect((await studioRefresh(post(url, body))).status).toBe(400);
    }
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it("reports a failure when Sanity cannot be reached", async () => {
    sanityFetch.mockRejectedValue(new Error("network"));
    expect((await studioRefresh(post(url, { id: "abc", type: "faq" }))).status).toBe(502);
    expect(revalidateTag).not.toHaveBeenCalled();
  });
});
