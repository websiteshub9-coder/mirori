import { describe, expect, it } from "vitest";

import robots from "@/app/robots";
import { buildOrganizationJsonLd } from "@/lib/seo/organization-json-ld";
import { buildPageMetadata } from "@/lib/seo/metadata";

describe("phase 4 SEO helpers", () => {
  it("sets canonical URLs", () => {
    const metadata = buildPageMetadata({
      title: "Contact",
      description: "Enquire with Mirori",
      path: "/contact/",
    });
    expect(metadata.alternates?.canonical).toContain("/contact/");
    expect(metadata.robots).toEqual({ index: true, follow: true });
  });

  it("disallows studio and api in robots", () => {
    const result = robots();
    const rule = Array.isArray(result.rules) ? result.rules[0] : result.rules;
    expect(rule?.disallow).toEqual(expect.arrayContaining(["/studio", "/api/"]));
    expect(result.sitemap).toContain("/sitemap.xml");
  });

  it("builds organization JSON-LD without inventing addresses", () => {
    const jsonLd = buildOrganizationJsonLd({
      siteName: "Mirori",
      businessDescription: "Event experiences",
      serviceAreas: ["London", "UK Nationwide"],
    });
    expect(jsonLd["@type"]).toBe("Organization");
    expect(jsonLd.address).toBeUndefined();
    expect(jsonLd.aggregateRating).toBeUndefined();
  });
});
