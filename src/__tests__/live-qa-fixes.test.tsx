import { readFileSync } from "node:fs";

import { renderToString } from "react-dom/server";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import sitemap from "@/app/sitemap";
import { CookieConsentBanner } from "@/components/consent/cookie-consent-banner";
import { WhatsAppFloat } from "@/components/contact/whatsapp-float";
import { SiteHeader } from "@/components/layout/site-header";
import { absoluteUrl } from "@/config/site";
import { rejectNonEssentialConsent } from "@/lib/analytics/consent";
import { ContactEnquiryForm } from "@/features/contact/components/contact-enquiry-form";
import { EnquiryForm } from "@/features/contact/components/enquiry-form";
import { HomepageSectionRenderer } from "@/features/homepage/section-renderer";
import type { ResolvedHomepageSection } from "@/features/homepage/resolve-section-data";
import type { ContactPageContent } from "@/types/content";
import nextConfig from "../../next.config";
import vercelConfig from "../../vercel.json";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

const page = {} as ContactPageContent;

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  window.localStorage.clear();
});

describe("prerendering", () => {
  it("never reads the clock while rendering the enquiry forms", () => {
    const now = vi.spyOn(Date, "now");
    renderToString(<EnquiryForm services={[]} />);
    renderToString(<ContactEnquiryForm page={page} />);
    expect(now).not.toHaveBeenCalled();
  });

  it("keeps the footer off screen while a page loads", () => {
    const layout = readFileSync("src/app/(website)/layout.tsx", "utf8");
    expect(layout).toMatch(/className="min-h-screen flex-1">\{children\}/);
  });
});

describe("addresses given to search engines", () => {
  it("drops only the trailing slash", () => {
    expect(new URL(absoluteUrl("/about/")).pathname).toBe("/about");
    expect(new URL(absoluteUrl("/")).pathname).toBe("/");
    expect(absoluteUrl("/#experiences")).toMatch(/\/#experiences$/);
  });

  it("lists no redirecting address in the sitemap", async () => {
    const paths = (await sitemap()).map((entry) => new URL(entry.url).pathname);
    expect(paths.length).toBeGreaterThan(9);
    expect(paths.filter((path) => path !== "/" && path.endsWith("/"))).toEqual([]);
  });
});

describe("homepage main heading", () => {
  const intro = {
    type: "brandIntroSection",
    section: {
      _key: "intro",
      _type: "brandIntroSection",
      heading: "Premium",
      eyebrow: "by Mirori.",
    },
  } as unknown as ResolvedHomepageSection;
  const hero = {
    type: "heroSection",
    section: { _key: "hero", _type: "heroSection", heading: "Hero" },
  } as unknown as ResolvedHomepageSection;

  it.each([
    ["without a hero", [intro]],
    ["with a hero", [hero, intro]],
  ])("is present exactly once %s", (_label, sections) => {
    render(<HomepageSectionRenderer sections={sections} />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });
});

describe("enquiry form accessibility and dates", () => {
  it("links each error to its field", () => {
    render(<ContactEnquiryForm page={page} />);
    const email = document.getElementById("contact-email")!;
    expect(email).toHaveAttribute("aria-required", "true");
    expect(email).not.toHaveAttribute("aria-invalid");
    fireEvent.submit(document.querySelector("form")!);
    for (const id of ["contact-email", "contact-event-type"]) {
      const field = document.getElementById(id)!;
      expect(field).toHaveAttribute("aria-invalid", "true");
      expect(document.getElementById(field.getAttribute("aria-describedby")!)).not.toBeNull();
    }
  });

  it("refuses an event date in the past", () => {
    render(<ContactEnquiryForm page={page} />);
    fireEvent.change(document.getElementById("contact-date")!, { target: { value: "2020-01-01" } });
    fireEvent.submit(document.querySelector("form")!);
    expect(document.getElementById("contact-date-error")).toHaveTextContent("has not passed");
  });
});

describe("site chrome", () => {
  it("shows no internal note in the cookie banner and does not claim to be modal", async () => {
    render(<CookieConsentBanner copy={{ enabled: true }} />);
    const banner = await screen.findByRole("dialog");
    expect(banner).not.toHaveTextContent(/client approval|legal advice/i);
    expect(banner).not.toHaveAttribute("aria-modal");
  });

  it("moves focus into the menu and back to its button", () => {
    render(<SiteHeader />);
    const open = screen.getByRole("button", { name: "Open menu" });
    fireEvent.click(open);
    expect(document.activeElement).toHaveTextContent("Close menu");
    fireEvent.keyDown(window, { key: "Escape" });
    expect(document.activeElement).toBe(open);
  });
});

it("keeps the WhatsApp welcome back until the cookie banner is answered", () => {
  vi.useFakeTimers();
  try {
    render(<WhatsAppFloat href="https://wa.me/1" waitForConsent />);
    act(() => void vi.advanceTimersByTime(10_000));
    expect(screen.queryByRole("dialog")).toBeNull();
    act(() => void rejectNonEssentialConsent());
    act(() => void vi.advanceTimersByTime(3_000));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  } finally {
    vi.useRealTimers();
  }
});

it("redirects every page of the previous website", async () => {
  const rules = await nextConfig.redirects!();
  const target = (path: string) => rules.find((rule) => rule.source === path)?.destination;
  for (const [path, destination] of [
    ["/about-us", "/about"],
    ["/contact-us", "/contact"],
    ["/our-booths", "/#experiences"],
  ] as const) {
    expect(target(path)).toBe(destination);
    // Vercel handles the original address, which ends in a slash, in one step.
    expect(vercelConfig.redirects).toContainEqual({
      source: `${path}/`,
      destination,
      permanent: true,
    });
  }
  // Destinations are final: none of them is redirected again.
  expect(rules.filter((rule) => rules.some((other) => other.source === rule.destination))).toEqual([]);
});

it("sends basic security headers and hides the framework name", async () => {
  const rules = await nextConfig.headers!();
  const names = rules.flatMap((rule) => rule.headers.map((header) => header.key));
  expect(names).toEqual(
    expect.arrayContaining([
      "X-Content-Type-Options",
      "Referrer-Policy",
      "Content-Security-Policy",
    ]),
  );
  expect(nextConfig.poweredByHeader).toBe(false);
});
