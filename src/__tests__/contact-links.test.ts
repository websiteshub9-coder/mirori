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

  it("resolves the Mirori WhatsApp destination from site settings", () => {
    const links = resolveContactLinks({
      siteName: "Mirori",
      contactPhone: "+44 7769 398914",
      whatsappNumber: "+44 7769 398914",
      whatsappDefaultMessage:
        "Hello Mirori, I'm interested in your event services. Could you please share more details?",
    });
    expect(links.whatsappHref).toBe(
      "https://wa.me/447769398914?text=Hello%20Mirori%2C%20I'm%20interested%20in%20your%20event%20services.%20Could%20you%20please%20share%20more%20details%3F",
    );
    expect(links.phoneDisplay).toBe("+44 7769 398914");
  });
});
