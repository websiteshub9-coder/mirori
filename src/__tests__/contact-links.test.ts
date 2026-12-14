import { describe, expect, it } from "vitest";

import {
  buildTelHref,
  buildWhatsAppHref,
  resolveContactLinks,
} from "@/lib/contact/contact-links";

describe("contact links", () => {
  it("builds wa.me links with encoded messages", () => {
    const href = buildWhatsAppHref("+44 7700 900123", "Hello Mirori");
    expect(href).toBe("https://wa.me/447700900123?text=Hello%20Mirori");
  });

  it("builds tel hrefs", () => {
    expect(buildTelHref("+44 7700 900123")).toBe("tel:+447700900123");
  });

  it("hides WhatsApp when no number is configured", () => {
    const links = resolveContactLinks({
      siteName: "Mirori",
      contactPhone: null,
      whatsappNumber: null,
      whatsappUrl: null,
    });
    expect(links.whatsappHref).toBeNull();
  });
});
