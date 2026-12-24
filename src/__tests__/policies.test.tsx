import { readFileSync } from "node:fs";

import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CookieConsentBanner, openCookiePreferences } from "@/components/consent/cookie-consent-banner";
import { resolvePrivacyHref } from "@/features/legal/legal-paths";
import { splitPolicySections } from "@/features/legal/lib/policy-sections";
import { getBuiltInPolicy, isPlaceholderPolicy, withBuiltInPolicy } from "@/features/legal/policies";
import { COOKIE_ROWS } from "@/features/legal/policies/cookie-policy";
import { resolvePolicyDetails } from "@/features/legal/policies/policy-details";
import { policyText } from "@/features/legal/policies/policy-text";
import { LegalPageTemplate } from "@/features/legal/templates/legal-page-template";
import { CONSENT_STORAGE_KEY, readStoredConsent, rejectNonEssentialConsent } from "@/lib/analytics/consent";
import { standardPolicyFields } from "@/sanity/plugins/standard-policy";
import { legalPageBySlugQuery, siteSettingsQuery } from "@/sanity/queries";
import { schemaTypes } from "@/sanity/schemas";
import type { LegalPageContent, SiteSettingsContent } from "@/types/content";

const SLUGS = ["privacy-policy", "cookie-policy"] as const;
const policy = (slug: string) => getBuiltInPolicy(slug)!;
const titles = (slug: string) => splitPolicySections(policy(slug).body).sections.map((section) => section.title);
const wording = (slug: string) => JSON.stringify(policy(slug));

beforeEach(() => {
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  vi.unstubAllGlobals();
});

describe("built-in policies", () => {
  it("cover every topic the business needs", () => {
    const privacy = titles("privacy-policy").join("\n");
    for (const topic of [
      /who we are/i, /information we collect/i, /enquiries and quotations/i, /messages, calls/i, /technical information/i,
      /cookies/i, /why we use/i, /what happens to an enquiry/i, /how long/i, /share information/i, /emails/i,
      /photography and video/i, /AI photo booths/i, /secure/i, /outside the UK/i, /your rights/i, /unhappy/i, /children/i,
      /changes/i, /contact us/i,
    ]) {
      expect(privacy).toMatch(topic);
    }
    const cookies = titles("cookie-policy").join("\n");
    for (const topic of [/what cookies/i, /what this website uses/i, /necessary/i, /analytics/i, /marketing/i, /accept, reject/i, /change your mind/i, /browser/i, /changes and questions/i]) {
      expect(cookies).toMatch(topic);
    }
  });

  it.each(SLUGS)("%s has no draft wording, blanks or claims of approval", (slug) => {
    expect(wording(slug)).not.toMatch(/draft|placeholder|lorem|TBC|TODO|\[insert|legally approved|fully compliant|certified/i);
    expect(isPlaceholderPolicy(policy(slug))).toBe(false);
  });

  it("describe the browser storage the code really uses", () => {
    const names = COOKIE_ROWS.map((row) => row.name);
    expect(names).toContain(CONSENT_STORAGE_KEY);
    const popupKey = /STORAGE_KEY = "([^"]+)"/.exec(readFileSync("src/components/contact/whatsapp-float.tsx", "utf8"))![1];
    expect(names).toContain(popupKey);
    expect(readFileSync("src/lib/analytics/consent.ts", "utf8")).toContain("365 * 24 * 60 * 60 * 1000");
  });

  it("use only formatting and content that Studio can edit", () => {
    const types = new Set(schemaTypes.map((type) => type.name));
    for (const slug of SLUGS) {
      for (const block of policy(slug).body as Array<{ _type: string; _key: string; style?: string }>) {
        if (block._type === "block") expect(["normal", "h2", "h3"]).toContain(block.style);
        else expect(types).toContain(block._type);
        expect(block._key).toBeTruthy();
      }
      expect(standardPolicyFields(slug)).toMatchObject({ title: policy(slug).title, body: policy(slug).body });
    }
    expect(standardPolicyFields("terms-and-conditions")).toBeNull();
  });
});

describe("choosing between Sanity and the built-in text", () => {
  const stored = (text: string) =>
    ({ _id: "p", title: "Ours", slug: "privacy-policy", body: policyText([text]) }) as LegalPageContent;

  it("always prefers text the client has published", () => {
    const page = stored("We look after your details.");
    expect(withBuiltInPolicy("privacy-policy", page)).toBe(page);
  });

  it.each([
    ["nothing is stored", null],
    ["the stored page is empty", { ...stored(""), body: null }],
    ["only the set-up notes are stored", stored("DRAFT — awaiting legal review. Replace with counsel-approved privacy policy before launch.")],
  ])("uses the complete policy when %s", (_, page) => {
    expect(withBuiltInPolicy("privacy-policy", page)).toBe(policy("privacy-policy"));
  });

  it("never invents another policy", () => {
    expect(withBuiltInPolicy("terms", null)).toBeNull();
    expect(getBuiltInPolicy("constructor")).toBeNull();
  });
});

describe("business details", () => {
  const labels = (settings: SiteSettingsContent | null) => resolvePolicyDetails(settings).rows.map((row) => row.label);

  it("leaves out what is unknown and shows what the client enters", () => {
    expect(labels(null)).toEqual(["Business", "Based in", "Email", "Online"]);
    const details = resolvePolicyDetails({
      legalName: "Example Events Ltd",
      contactPhone: "+44 7700 900123",
      address: { line1: "1 Example Street", city: "London", postalCode: "N1 1AA" },
      privacyDetails: { email: "privacy@example.com", companyNumber: "00000000", registrationNumber: "Z0000000", enquiryRetention: "12 months" },
    } as SiteSettingsContent);
    expect(details.rows.map((row) => row.value)).toEqual([
      "Mirori", "Example Events Ltd", "00000000", "Z0000000", "1 Example Street, London, N1 1AA", "privacy@example.com", "+44 7700 900123", "Enquiry form",
    ]);
    expect(details.enquiryRetention).toBe("12 months");
  });

  it("asks Sanity for every field", () => {
    expect(legalPageBySlugQuery).toContain("eyebrow");
    expect(siteSettingsQuery).toMatch(/privacyDetails\{ email, companyNumber, registrationNumber, enquiryRetention \}/);
  });
});

describe("policy page", () => {
  it.each(SLUGS)("%s has one title, numbered sections and a contents list whose links all work", (slug) => {
    const { container } = render(<LegalPageTemplate page={policy(slug)} />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    const links = [...container.querySelectorAll<HTMLAnchorElement>("nav[aria-label='On this page'] div a")];
    expect(links.map((link) => link.textContent!.replace(/^\d\d/, ""))).toEqual(titles(slug));
    for (const link of links) expect(container.querySelector(link.getAttribute("href")!)).not.toBeNull();
    const ids = [...container.querySelectorAll("[id]")].map((element) => element.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(screen.getByText("24 December 2026")).toBeInTheDocument();
    expect(screen.queryByText(/awaiting/i)).toBeNull();
  });

  it("shows edited text from Sanity, keeps repeated headings apart and drops empty boxes", () => {
    const page = {
      _id: "p",
      title: "Privacy notice",
      slug: "privacy-policy",
      eyebrow: "Client eyebrow",
      body: policyText(["## Same", "First **bold**", "## Same", "Second", { panel: "retention" }]),
    } as LegalPageContent;
    const { container, rerender } = render(<LegalPageTemplate page={page} />);
    expect(screen.getByText("Client eyebrow")).toBeInTheDocument();
    expect(container.querySelector("#same")).toHaveTextContent("First bold");
    expect(container.querySelector("#same-2")).toHaveTextContent("Second");
    expect(screen.queryByText(/are kept for/)).toBeNull();
    rerender(<LegalPageTemplate page={page} siteSettings={{ privacyDetails: { enquiryRetention: "12 months" } } as SiteSettingsContent} />);
    expect(screen.getByText(/12 months/)).toBeInTheDocument();
  });

  it("shows and changes the visitor's cookie choice inside the Cookie Policy", () => {
    render(<LegalPageTemplate page={policy("cookie-policy")} />);
    const panel = within(screen.getByRole("status").parentElement!);
    expect(panel.getByRole("status")).toHaveTextContent(/not chosen yet/);
    fireEvent.click(panel.getByRole("button", { name: "Accept all" }));
    expect(panel.getAllByText("On")).toHaveLength(2);
    fireEvent.click(panel.getByRole("button", { name: "Reject optional" }));
    expect(panel.getAllByText("Off")).toHaveLength(2);
    expect(readStoredConsent()?.categories).toEqual({ necessary: true, analytics: false, marketing: false });
  });
});

describe("cookie banner", () => {
  it("makes accepting and rejecting equally prominent", () => {
    render(<CookieConsentBanner copy={{ acceptLabel: "Accept", declineLabel: "Decline" }} />);
    expect(screen.getByRole("button", { name: "Accept" }).className).toBe(
      screen.getByRole("button", { name: "Decline" }).className,
    );
  });

  it("opens from the footer with the saved choice and takes keyboard focus along", () => {
    rejectNonEssentialConsent();
    render(<CookieConsentBanner copy={null} />);
    expect(screen.queryByRole("dialog")).toBeNull();
    act(() => openCookiePreferences());
    expect(screen.getByRole("dialog")).toHaveFocus();
    expect(screen.getByRole("checkbox", { name: /Analytics/ })).not.toBeChecked();
  });
});

it("links the contact form to this website's own policy", () => {
  for (const stored of [null, "", "https://mirori.co.uk/privacy-policy/", "https://www.mirori.co.uk/privacy-policy"]) {
    expect(resolvePrivacyHref(stored)).toBe("/privacy-policy/");
  }
  expect(resolvePrivacyHref("https://example.com/privacy")).toBe("https://example.com/privacy");
});
