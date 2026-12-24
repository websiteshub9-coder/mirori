import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import robots from "@/app/robots";
import { CookieConsentBanner } from "@/components/consent/cookie-consent-banner";
import { WhatsAppFloat } from "@/components/contact/whatsapp-float";
import { JsonLd, serializeJsonLd } from "@/components/seo/json-ld";
import { legalPathFromSlug } from "@/features/legal/legal-paths";
import { LegalPageTemplate } from "@/features/legal/templates/legal-page-template";
import { acceptAllConsent, readStoredConsent } from "@/lib/analytics/consent";
import { planRevalidation } from "@/lib/sanity/revalidate-map";
import { buildBreadcrumbJsonLd } from "@/lib/seo/breadcrumb-json-ld";
import { buildOrganizationJsonLd, buildWebsiteJsonLd } from "@/lib/seo/organization-json-ld";
import { legalPageBySlugQuery, siteSettingsQuery } from "@/sanity/queries";
import { cookieConsent } from "@/sanity/schemas/objects/cookieConsent";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  vi.unstubAllEnvs();
});

const block = (text: string, extra = {}) => ({
  _type: "block",
  _key: text,
  style: "normal",
  markDefs: [],
  children: [{ _type: "span", _key: "s", text, marks: [] }],
  ...extra,
});

describe("legal pages from Sanity", () => {
  it("keeps headings, lists and links", () => {
    render(
      <LegalPageTemplate
        page={{
          _id: "p",
          title: "Privacy Policy",
          slug: "privacy-policy",
          introduction: "In short.",
          lastUpdated: "2026-12-01",
          body: [
            block("Your data", { style: "h2" }),
            block("Retention", { style: "h3" }),
            block("One item", { listItem: "bullet", level: 1 }),
            {
              ...block("Contact us"),
              markDefs: [{ _key: "l", _type: "link", href: "/contact" }],
              children: [{ _type: "span", _key: "s", text: "Contact us", marks: ["l"] }],
            },
          ],
        }}
      />,
    );
    expect(screen.getByRole("heading", { level: 2, name: "Your data" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "Retention" })).toBeInTheDocument();
    expect(screen.getByText("One item").closest("ul")).not.toBeNull();
    expect(screen.getByRole("link", { name: "Contact us" })).toHaveAttribute("href", "/contact");
    expect(screen.getByText("In short.")).toBeInTheDocument();
    expect(screen.getByText("1 December 2026")).toBeInTheDocument();
    expect(screen.queryByText(/awaiting Mirori legal review/)).toBeNull();
  });

  it("gives further policies their own page and refreshes it on publish", () => {
    expect(legalPathFromSlug("privacy-policy")).toBe("/privacy-policy/");
    expect(legalPathFromSlug("terms")).toBe("/legal/terms/");
    expect(planRevalidation({ _type: "legalPage", slug: "terms" })).toMatchObject({
      tags: ["legal"],
      paths: ["/legal/terms/"],
    });
    expect(legalPageBySlugQuery).toContain("introduction");
  });
});

describe("cookie banner wording from Sanity", () => {
  const fields = (cookieConsent as unknown as { fields: { name: string; type: string }[] }).fields;

  it("asks Sanity for every editable field, all of them plain text", () => {
    const query = siteSettingsQuery.slice(siteSettingsQuery.indexOf("cookieConsent{"));
    for (const field of fields) expect(query).toContain(field.name);
    expect(new Set(fields.map((field) => field.type))).toEqual(
      new Set(["boolean", "string", "text", "link"]),
    );
  });

  it("shows the client's words, with safe defaults for empty fields", () => {
    render(
      <CookieConsentBanner
        copy={{
          title: "Biscuits",
          manageLabel: "Choose",
          preferencesTitle: "Your choices",
          analyticsDescription: "Counting visits",
          policyLink: { label: "Cookies page" },
        }}
      />,
    );
    expect(screen.getByRole("heading", { name: "Biscuits" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Cookies page" })).toHaveAttribute("href", "/cookie-policy");
    expect(screen.getByRole("link", { name: "Privacy Policy" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Choose" }));
    expect(screen.getByRole("heading", { name: "Your choices" })).toBeInTheDocument();
    expect(screen.getByText("Counting visits")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: /Necessary/ })).toBeDisabled();
    expect(screen.getByRole("checkbox", { name: /Analytics/ })).not.toBeChecked();
  });

  it("saves a custom choice", () => {
    render(<CookieConsentBanner copy={null} />);
    fireEvent.click(screen.getByRole("button", { name: "Manage preferences" }));
    fireEvent.click(screen.getByRole("checkbox", { name: /Analytics/ }));
    fireEvent.click(screen.getByRole("button", { name: "Save preferences" }));
    expect(readStoredConsent()?.categories).toEqual({ necessary: true, analytics: true, marketing: false });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("never asks again because the wording changed", () => {
    acceptAllConsent();
    render(<CookieConsentBanner copy={{ title: "Completely new wording" }} />);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(readStoredConsent()?.categories.analytics).toBe(true);
  });
});

it("lets the client switch off the WhatsApp box but keep the button", () => {
  vi.useFakeTimers();
  render(<WhatsAppFloat href="https://wa.me/1" popup={{ enabled: false }} />);
  vi.advanceTimersByTime(10_000);
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.getByRole("link", { name: "Chat on WhatsApp" })).toBeInTheDocument();
  vi.useRealTimers();
});

describe("structured data", () => {
  it("cannot be broken out of by CMS text", () => {
    const evil = { name: "</script><script>alert(1)</script>", other: "a\u2028b" };
    const { container } = render(<JsonLd data={evil} />);
    expect(container.querySelectorAll("script")).toHaveLength(1);
    expect(serializeJsonLd(evil)).not.toContain("<");
    expect(JSON.parse(container.querySelector("script")!.innerHTML)).toEqual(evil);
  });

  it("describes one organisation and never invents an address", () => {
    const organization = buildOrganizationJsonLd({ siteName: "Mirori" });
    const website = buildWebsiteJsonLd() as { publisher: { "@id": string } };
    expect(website.publisher["@id"]).toBe(organization["@id"]);
    expect(organization["@type"]).toBe("Organization");
    expect(organization).not.toHaveProperty("address");
  });

  it("builds breadcrumbs with addresses that do not redirect", () => {
    const { itemListElement } = buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "London", path: "/locations/london/" },
    ]);
    expect(itemListElement[1]).toMatchObject({ position: 2, name: "London" });
    expect(itemListElement[1]!.item).toMatch(/\/locations\/london$/);
  });
});

describe("robots.txt", () => {
  const rules = () => {
    const value = robots().rules;
    return Array.isArray(value) ? value : [value];
  };

  it("lets search and AI crawlers read public pages and data, not Studio", () => {
    const named = rules()[1]!;
    for (const agent of ["Googlebot", "Bingbot", "Google-Extended", "GPTBot", "OAI-SearchBot", "ClaudeBot", "PerplexityBot"]) {
      expect(named.userAgent).toContain(agent);
    }
    for (const rule of rules()) {
      expect(rule.allow).toEqual(["/", "/api/public/"]);
      expect(rule.disallow).toEqual(["/studio", "/api/"]);
    }
  });

  it("blocks everything while the site is a client preview", () => {
    vi.stubEnv("MIRORI_PREVIEW_MODE", "true");
    expect(rules()).toEqual([{ userAgent: "*", disallow: "/" }]);
  });
});
