// @vitest-environment node
import { createSchema, validateDocument, type SanityClient, type SanityDocument, type Workspace } from "sanity";
import { describe, expect, it } from "vitest";

import { resolvePrivacyHref } from "@/features/legal/legal-paths";
import { completeContent } from "@/sanity/lib/complete-content";
import { schemaTypes } from "@/sanity/schemas";

// Every address is free and every linked document exists.
const client = { fetch: async () => true, withConfig: () => client, config: () => ({}) } as unknown as SanityClient;
const schema = createSchema({ name: "test", types: schemaTypes as never });
const i18n = { currentLocale: { id: "en-US" }, loadNamespaces: async () => {}, t: (key: string) => key };
const workspace = { schema, i18n } as unknown as Workspace;

/** Runs the checks of Sanity Studio itself. It disables Publish when there is an error. */
async function check(document: Record<string, unknown>) {
  const markers = await validateDocument({
    document: { _id: "test", _rev: "1", _createdAt: "", _updatedAt: "", ...document } as unknown as SanityDocument,
    workspace,
    getClient: () => client,
    getDocumentExists: async () => true,
  });
  const list = (level: string) =>
    markers.filter((marker) => marker.level === level).map((marker) => `${marker.path.map((part) => (typeof part === "object" ? (part as { _key?: string })._key : part)).join(".")}: ${marker.message}`);
  return { errors: list("error"), warnings: list("warning") };
}

/** The Contact page as it is published today. */
const contactPage = {
  _id: "contactPage",
  _type: "contactPage",
  title: "Contact Mirori",
  eyebrow: "START YOUR ENQUIRY",
  headingLead: "Tell us about",
  headingAccent: "your event.",
  introduction:
    "Share a few details about your wedding, celebration or corporate event and the Mirori team will help you choose the right experience.",
  formHeading: "EVENT ENQUIRY",
  privacyConsentLabel: "I agree to Mirori contacting me about my enquiry, in line with the Privacy Policy.",
  privacyPolicyUrl: "/privacy-policy/",
  reassurancePoints: [
    { _key: "a", _type: "featureItem", iconKey: "sparkle", title: "PERSONAL SERVICE" },
    { _key: "b", _type: "featureItem", iconKey: "premium", title: "TAILORED QUOTES" },
    { _key: "c", _type: "featureItem", iconKey: "team", title: "FRIENDLY GUIDANCE" },
  ],
  seo: { _type: "seo", canonicalPath: "/contact/", metaTitle: "Contact | Plan your event with Mirori" },
  showSocialLinks: true,
  useSiteContactDetails: true,
};

describe("publishing the Contact page", () => {
  it("has nothing to fix as it stands, or after editing the heading and introduction", async () => {
    expect(await check(contactPage)).toEqual({ errors: [], warnings: [] });
    expect(
      await check({ ...contactPage, headingLead: "Talk to us about", introduction: "A new introduction." }),
    ).toEqual({ errors: [], warnings: [] });
  });

  it.each([undefined, "", "/privacy-policy/", "https://www.mirori.co.uk/privacy-policy/"])(
    "accepts %s as the Privacy Policy link",
    async (privacyPolicyUrl) => {
      expect(await check({ ...contactPage, privacyPolicyUrl })).toEqual({ errors: [], warnings: [] });
      expect(resolvePrivacyHref(privacyPolicyUrl)).toBe("/privacy-policy/");
    },
  );

  it.each(["privacy policy", "javascript:alert(1)", "//evil.example", "www.mirori.co.uk"])(
    "refuses %s, and the form still links to the policy",
    async (privacyPolicyUrl) => {
      const { errors } = await check({ ...contactPage, privacyPolicyUrl });
      expect(errors).toHaveLength(1);
      expect(errors[0]).toMatch(/^privacyPolicyUrl: This link cannot work/);
      expect(resolvePrivacyHref(privacyPolicyUrl)).toBe("/privacy-policy/");
    },
  );

  it("only mentions an icon that is no longer offered", async () => {
    const { errors, warnings } = await check({
      ...contactPage,
      reassurancePoints: [{ _key: "a", _type: "featureItem", iconKey: "old-icon", title: "Kept" }],
    });
    expect(errors).toEqual([]);
    expect(warnings).toEqual([expect.stringContaining("You can still publish")]);
  });
});

type Field = { name: string; type: { name: string; jsonType: string; fields?: Field[]; of?: Field["type"][]; type?: Field["type"] } };
const isA = (type: Field["type"] | undefined, name: string): boolean => Boolean(type && (type.name === name || isA(type.type, name)));

/** Overlong text, retired choices, odd numbers and half-finished entries everywhere. */
function messy(type: Field["type"], name = ""): unknown {
  if (isA(type, "reference") || isA(type, "block") || isA(type, "image") || isA(type, "file")) return undefined;
  if (isA(type, "slug")) return { _type: "slug", current: "a-page" };
  if (isA(type, "date")) return "2026-01-01";
  if (isA(type, "datetime")) return "2026-01-01T00:00:00Z";
  if (isA(type, "url")) return "https://example.com/";
  if (type.jsonType === "string") {
    if (/href|url/i.test(name)) return "/a-page/";
    return /email/i.test(name) ? "a@example.com" : "Too long ".repeat(700);
  }
  if (type.jsonType === "number") return 1000.5;
  if (type.jsonType === "boolean") return true;
  if (type.jsonType === "array") {
    return (type.of ?? []).flatMap((member, index) => {
      const value = messy(member, name);
      if (value === undefined) return [];
      if (typeof value !== "object") return [value, value];
      return [
        { ...value, _type: member.name, _key: `full${index}` },
        { _type: member.name, _key: `empty${index}` },
      ];
    });
  }
  return Object.fromEntries(
    (type.fields ?? []).map((field) => [field.name, messy(field.type, field.name)]).filter(([, value]) => value !== undefined),
  );
}

const documentTypes = (schemaTypes as { name: string; type: string }[])
  .filter((type) => type.type === "document")
  .map((type) => type.name);

describe("publishing every kind of content", () => {
  it("never blocks on length, order, amounts, old choices or unfinished details", async () => {
    const blocked: Record<string, string[]> = {};
    for (const name of documentTypes) {
      const document = messy(schema.get(name) as never) as Record<string, unknown>;
      // Two essentials that the generator cannot invent.
      if (name === "galleryItem") document.media = { source: "r2", alt: "", r2: { objectKey: "a.jpg", publicUrl: "https://example.com/a.jpg", mediaType: "image" } };
      if (name === "faq") document.answer = [{ _type: "block", _key: "a", children: [{ _type: "span", _key: "b", text: "Yes", marks: [] }], markDefs: [], style: "normal" }];
      const { errors } = await check({ ...document, _type: name });
      if (errors.length > 0) blocked[name] = errors;
    }
    expect(blocked).toEqual({});
  });

  it("still blocks an empty document that needs a name, an address or its main content", async () => {
    const essentials: Record<string, string[]> = {};
    for (const name of documentTypes) {
      const { errors } = await check({ _type: name });
      if (errors.length > 0) essentials[name] = errors.map((error) => error.split(":")[0] ?? "").sort();
    }
    const page = ["slug", "slug.current", "title"];
    expect(essentials).toEqual({
      homepage: ["sections"],
      service: page,
      equipmentCategory: page,
      equipmentItem: page,
      galleryCategory: page,
      galleryItem: ["media", "title"],
      testimonial: ["authorName", "quote"],
      faq: ["answer", "question"],
      locationPage: page,
      blogPost: page,
      blogCategory: page,
      legalPage: page,
      offer: page,
    });
  });

  it("still blocks links that cannot work, bad emails, negative prices and impossible dates", async () => {
    const link = { _type: "cta", label: "Go", href: "javascript:alert(1)" };
    expect((await check({ ...contactPage, cta: link })).errors).toEqual([expect.stringContaining("This link cannot work")]);
    expect((await check({ _type: "siteSettings", siteName: "Mirori", contactEmail: "nope" })).errors).toHaveLength(1);
    expect((await check({ _type: "siteSettings", siteName: "Mirori", whatsappUrl: "/chat/" })).errors).toHaveLength(1);
    const equipment = { _type: "equipmentItem", title: "Booth", slug: { _type: "slug", current: "booth" } };
    expect((await check({ ...equipment, pricing: { price: -1 } })).errors.length).toBeGreaterThan(0);
    const offer = { _type: "offer", title: "Offer", slug: { _type: "slug", current: "offer" } };
    expect((await check({ ...offer, startDate: "2026-02-02", endDate: "2026-02-01" })).errors).toHaveLength(1);
  });

  it("lets an existing review with an emptied link be published", async () => {
    const review = { _type: "testimonial", authorName: "A", quote: "Lovely.", externalUrl: "" };
    expect((await check(review)).errors).toEqual([]);
  });
});

describe("unfinished details on the website", () => {
  it("leaves out buttons, links, social icons and points without their essentials", () => {
    const point = (title: string | null) => ({ title, iconKey: null, description: "x" });
    expect(
      completeContent({
        cta: { label: "Go", href: null },
        links: [{ label: "A", href: "/a/" }, { label: null, href: "/b/" }],
        socialLinks: [{ platform: "instagram", url: null }, { platform: "x", url: "https://x.com/a" }],
        items: [point("Kept"), point(" ")],
        nodes: [{ label: "Kept", href: null, orbit: "inner", iconKey: null }],
        untouched: [null, 0, "", { title: null }],
      }),
    ).toEqual({
      cta: null,
      links: [{ label: "A", href: "/a/" }],
      socialLinks: [{ platform: "x", url: "https://x.com/a" }],
      items: [point("Kept")],
      nodes: [{ label: "Kept", href: null, orbit: "inner", iconKey: null }],
      untouched: [null, 0, "", { title: null }],
    });
  });
});
