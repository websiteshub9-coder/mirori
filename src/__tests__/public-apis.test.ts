import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/api/public-content", () => ({
  isPublicContentUnavailable: () => false,
  loadPublicServices: vi.fn(async () => [
    {
      _id: "svc1",
      title: "360 Photo Booth Hire",
      slug: "360-photo-booth-hire",
      pricing: { priceOnRequest: true },
    },
  ]),
  loadPublicEquipment: vi.fn(async () => [
    {
      _id: "eq1",
      title: "Backdrop kit",
      slug: "backdrop-kit",
      pricing: { priceOnRequest: true, priceLabel: "Price on request" },
    },
  ]),
  loadPublicFaqs: vi.fn(async () => [
    {
      _id: "faq1",
      question: "Do you travel?",
      answerPlain: "Yes, across the UK.",
    },
  ]),
  loadPublicServiceAreas: vi.fn(async () => [
    {
      _id: "loc1",
      title: "London",
      slug: "london",
      summary: "Coverage across Greater London.",
    },
  ]),
}));

import { GET as getServices } from "@/app/api/content/services/route";
import { GET as getEquipment } from "@/app/api/content/equipment/route";
import { GET as getFaqs } from "@/app/api/content/faqs/route";
import { GET as getServiceAreas } from "@/app/api/content/service-areas/route";
import { GET as getPricing } from "@/app/api/content/pricing/route";

describe("public content APIs", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns services with cache headers", async () => {
    const response = await getServices();
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toContain("s-maxage=300");
    const json = await response.json();
    expect(json.ok).toBe(true);
    expect(json.data.items[0].slug).toBe("360-photo-booth-hire");
    expect(json.data.items[0].pricing.amount).toBeNull();
  });

  it("returns equipment without inventing prices", async () => {
    const response = await getEquipment();
    const json = await response.json();
    expect(json.data.items[0].pricing.priceOnRequest).toBe(true);
    expect(json.data.items[0].pricing.amount).toBeNull();
  });

  it("returns faqs and service areas", async () => {
    const faqs = await (await getFaqs()).json();
    const areas = await (await getServiceAreas()).json();
    expect(faqs.data.items[0].question).toBe("Do you travel?");
    expect(areas.data.items[0].impliesPhysicalOffice).toBe(false);
  });

  it("returns pricing snapshot", async () => {
    const response = await getPricing();
    const json = await response.json();
    expect(json.data.services).toHaveLength(1);
    expect(json.data.equipment).toHaveLength(1);
  });
});
