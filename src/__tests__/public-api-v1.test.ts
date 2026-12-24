import { readFileSync } from "node:fs";

import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const content = vi.hoisted(() => ({
  getServices: vi.fn(),
  getEquipment: vi.fn(),
  getFaqs: vi.fn(),
  getLocationPages: vi.fn(),
  getSiteSettings: vi.fn(),
}));
vi.mock("@/sanity/lib/content", () => content);

import { GET as business } from "@/app/api/public/v1/business/route";
import { GET as equipment } from "@/app/api/public/v1/equipment/route";
import { GET as faqs } from "@/app/api/public/v1/faqs/route";
import { GET as locations } from "@/app/api/public/v1/locations/route";
import { GET as services } from "@/app/api/public/v1/services/route";
import { GET as llms } from "@/app/api/public/llms/route";

const request = (query = "") => new NextRequest(`https://mirori.example/api/public/v1/x${query}`);

const item = (n: number, extra = {}) => ({
  _id: `item-${n}`,
  title: `Item ${n}`,
  slug: `item-${n}`,
  shortDescription: "Summary",
  featured: n === 1,
  availability: "available",
  category: { _id: "c", title: "Lighting", slug: n === 1 ? "lighting" : "props" },
  pricing: { priceOnRequest: true, priceLabel: "Price on request" },
  // Never meant for the public.
  internalNote: "PRIVATE",
  ...extra,
});

beforeEach(() => {
  content.getServices.mockResolvedValue([item(1), item(2, { pricing: { price: 450 } })]);
  content.getEquipment.mockResolvedValue([item(1), item(2), item(3)]);
  content.getFaqs.mockResolvedValue([
    { _id: "f1", question: "Do you travel?", category: "travel", answer: [{ _type: "block", children: [{ _type: "span", text: "Yes." }] }] },
  ]);
  content.getLocationPages.mockResolvedValue([{ _id: "l", title: "London", slug: "london" }]);
  content.getSiteSettings.mockResolvedValue({
    siteName: "Mirori",
    contactPhone: "+44 7700 900123",
    businessDescription: "Event\n## experiences",
    analytics: { measurementId: "PRIVATE" },
  });
});

afterEach(() => vi.clearAllMocks());

describe("public read API", () => {
  it("returns a stable, documented shape with full addresses", async () => {
    const response = await services(request());
    expect(response.status).toBe(200);
    expect(response.headers.get("access-control-allow-origin")).toBe("*");
    expect(response.headers.get("cache-control")).toContain("s-maxage=60");
    const { ok, data } = await response.json();
    expect(ok).toBe(true);
    expect(data.version).toBe("1");
    expect(data.pagination).toEqual({ total: 2, limit: 50, offset: 0, count: 2 });
    expect(data.items[0]).toMatchObject({
      slug: "item-1",
      pricing: { priceOnRequest: true, amount: null },
    });
    expect(data.items[0].url).toMatch(/^https?:\/\/.+\/experiences\/item-1$/);
    expect(data.items[1].pricing).toMatchObject({ amount: 450, currency: "GBP" });
  });

  it("asks Sanity for published content only and leaves private fields out", async () => {
    const bodies = await Promise.all(
      [services, equipment, faqs, locations].map(async (get) => (await get(request())).text()),
    );
    bodies.push(await (await business()).text());
    expect(bodies.join()).not.toContain("PRIVATE");
    for (const load of Object.values(content)) {
      expect(load).toHaveBeenCalled();
      for (const [options] of load.mock.calls) expect(options).toEqual({ preview: false });
    }
  });

  it("pages and filters", async () => {
    const page = await (await equipment(request("?limit=1&offset=1"))).json();
    expect(page.data.items.map((entry: { id: string }) => entry.id)).toEqual(["item-2"]);
    expect(page.data.pagination).toEqual({ total: 3, limit: 1, offset: 1, count: 1 });
    const filtered = await (await equipment(request("?category=props&featured=false"))).json();
    expect(filtered.data.pagination.total).toBe(2);
  });

  it.each(["?limit=0", "?limit=101", "?limit=1.5", "?offset=-1", "?featured=yes", "?category=A%20B", "?draft=true", "?constructor=x"])(
    "refuses %s",
    async (query) => {
      const response = await equipment(request(query));
      expect(response.status).toBe(400);
      expect(response.headers.get("cache-control")).toBe("no-store");
      expect((await response.json()).error.code).toBe("invalid_parameter");
      expect(content.getEquipment).not.toHaveBeenCalled();
    },
  );

  it("hides the cause of a failure", async () => {
    content.getFaqs.mockRejectedValue(new Error("token sk-secret"));
    const response = await faqs(request());
    expect(response.status).toBe(502);
    expect(await response.text()).not.toContain("secret");
  });

  it("reports missing business details as null instead of guessing", async () => {
    const { data } = await (await business()).json();
    expect(data).toMatchObject({ telephone: "+44 7700 900123", email: null, address: null });
    expect(data.openingHours).toEqual([]);
  });
});

describe("llms.txt", () => {
  it("is built from published content and invents nothing", async () => {
    const response = await llms();
    expect(response.headers.get("content-type")).toContain("text/plain");
    const text = await response.text();
    expect(text).toMatch(/^# Mirori\n\n> Event ## experiences\n/);
    expect(text).toContain("Price: Price on request.");
    expect(text).toContain("Price: £450.");
    expect(text).toContain("**Do you travel?** Yes.");
    expect(text).toContain("Telephone: +44 7700 900123");
    expect(text).not.toMatch(/Email:|undefined|null|PRIVATE/);
  });

  it("fails cleanly when content cannot be read", async () => {
    content.getServices.mockRejectedValue(new Error("down"));
    expect((await llms()).status).toBe(503);
  });
});

describe("OpenAPI document", () => {
  const read = (path: string) => readFileSync(path, "utf8");

  it("is served exactly as documented", () => {
    expect(read("openapi/openapi.yaml")).toBe(read("docs/api/openapi.yaml"));
  });

  it("describes every public endpoint and no private one", () => {
    const text = read("docs/api/openapi.yaml");
    for (const name of ["services", "equipment", "locations", "faqs", "business"]) {
      expect(text).toContain(`/api/public/v1/${name}:`);
    }
    expect(text).not.toMatch(/\/api\/(?:revalidate|webhooks|studio|draft-mode|media)/);
  });
});
