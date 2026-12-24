import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const read = vi.hoisted(() => vi.fn());
vi.mock("@/sanity/client", () => ({ getSanityClient: () => ({ fetch: read }), sanityFetch: vi.fn() }));
vi.mock("next/cache", () => ({ revalidateTag: vi.fn(), revalidatePath: vi.fn() }));

import { POST } from "@/app/api/webhooks/sanity/route";
import { buildContentPublishedEnvelope } from "@/lib/webhooks/content-published";

const fetchMock = vi.fn();
vi.spyOn(console, "info").mockImplementation(() => {});
vi.spyOn(console, "warn").mockImplementation(() => {});
vi.spyOn(console, "error").mockImplementation(() => {});

const post = {
  _id: "post-1",
  _type: "blogPost",
  title: "Five ideas",
  slug: "five-ideas",
  isPublic: true,
  imageUrl: "https://cdn.sanity.io/images/p/d/a.jpg",
  imageAlt: "Guests",
};

async function notify(body: Record<string, unknown>, headers: Record<string, string> = {}) {
  const response = await POST(
    new NextRequest("https://mirori.example/api/webhooks/sanity", {
      method: "POST",
      headers: { "x-sanity-webhook-secret": "s3cret", "sanity-operation": "create", ...headers },
      body: JSON.stringify(body),
    }),
  );
  await new Promise((resolve) => setTimeout(resolve, 0));
  return response;
}

beforeEach(() => {
  read.mockReset().mockResolvedValue(post);
  vi.stubGlobal("fetch", fetchMock.mockReset().mockResolvedValue(new Response(null, { status: 200 })));
  vi.stubEnv("SANITY_REVALIDATE_SECRET", "s3cret");
  vi.stubEnv("MIRORI_CONTENT_WEBHOOK_URL", "https://hooks.example.test/social");
  vi.stubEnv("MIRORI_WEBHOOK_SECRET", "signing");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("published content events", () => {
  it("sends one event with the public address when an article is first published", async () => {
    expect((await notify({ _type: "blogPost", _id: "post-1" })).status).toBe(200);
    const event = JSON.parse(fetchMock.mock.calls[0]![1].body);
    expect(event).toMatchObject({
      type: "blog.published",
      data: { contentId: "post-1", contentType: "blogPost", slug: "five-ideas", title: "Five ideas" },
    });
    expect(event.data.url).toMatch(/\/blog\/five-ideas$/);
    expect(event.data.image).toEqual({ url: `${post.imageUrl}?w=1200&auto=format`, alt: "Guests" });
  });

  it.each([
    ["an ordinary edit", { _type: "blogPost", _id: "post-1" }, { "sanity-operation": "update" }],
    ["a deletion", { _type: "blogPost", _id: "post-1" }, { "sanity-operation": "delete" }],
    ["a draft", { _type: "blogPost", _id: "drafts.post-1" }, {}],
    ["other content", { _type: "faq", _id: "faq-1" }, {}],
    ["another dataset", { _type: "blogPost", _id: "post-1" }, { "sanity-dataset": "staging" }],
    ["a wrong secret", { _type: "blogPost", _id: "post-1" }, { "x-sanity-webhook-secret": "no" }],
  ])("sends nothing for %s", async (_label, body, headers) => {
    await notify(body, headers);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sends an event when a photo is approved later", async () => {
    read.mockResolvedValue({ ...post, _id: "g", _type: "galleryItem", slug: null });
    await notify({ _type: "galleryItem", _id: "g", becamePublic: true }, { "sanity-operation": "update" });
    const event = JSON.parse(fetchMock.mock.calls[0]![1].body);
    expect(event.type).toBe("gallery.published");
    expect(event.data.url).toMatch(/\/gallery$/);
  });

  it("sends an event when an offer is first published", async () => {
    read.mockResolvedValue({ ...post, _id: "o", _type: "offer", slug: "weekday" });
    await notify({ _type: "offer", _id: "o" });
    const event = JSON.parse(fetchMock.mock.calls[0]![1].body);
    expect(event.type).toBe("offer.published");
    expect(event.data.url).toMatch(/\/offers#weekday$/);
  });

  it("sends nothing for unapproved content or while the site is a client preview", async () => {
    read.mockResolvedValue({ ...post, isPublic: false });
    await notify({ _type: "blogPost", _id: "post-1" });
    read.mockResolvedValue(post);
    vi.stubEnv("MIRORI_PREVIEW_MODE", "true");
    await notify({ _type: "blogPost", _id: "post-1" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("still refreshes the website when the automation tool is down or not configured", async () => {
    fetchMock.mockRejectedValue(new Error("down"));
    expect((await notify({ _type: "blogPost", _id: "post-1" })).status).toBe(200);
    vi.stubEnv("MIRORI_CONTENT_WEBHOOK_URL", "");
    expect((await notify({ _type: "blogPost", _id: "post-1" })).status).toBe(200);
  });

  it("gives the same item the same event ID, so repeats can be ignored", () => {
    expect(buildContentPublishedEnvelope(post)!.id).toBe(
      buildContentPublishedEnvelope({ ...post, title: "Edited" })!.id,
    );
  });
});
