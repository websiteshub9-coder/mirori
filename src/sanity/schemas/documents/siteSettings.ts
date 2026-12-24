import { defineArrayMember, defineField, defineType } from "sanity";

import { validateOptionalDecorativeMediaRef } from "../../lib/media-field-validation";
import { isValidEmail, isValidPhone } from "../../lib/validation";
import { webAddress } from "../../lib/link-rules";

/**
 * Global business + brand configuration (singleton).
 * Business information lives here — do not duplicate on footer/contact unless overridden.
 */
export const siteSettings = defineType({
  name: "siteSettings",
  title: "Website settings",
  type: "document",
  groups: [
    { name: "brand", title: "Business and logo", default: true },
    { name: "contact", title: "Contact" },
    { name: "social", title: "Social" },
    { name: "seo", title: "Social sharing" },
    { name: "consent", title: "Cookie banner" },
    { name: "privacy", title: "Policy details" },
  ],
  fields: [
    defineField({
      name: "siteName",
      title: "Business / site name",
      type: "string",
      group: "brand",
      validation: (rule) => [rule.required().warning("Add the business name. Until then the website uses “Mirori”."), rule.max(80)],
    }),
    defineField({
      name: "legalName",
      title: "Legal business name",
      type: "string",
      group: "brand",
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: "tagline",
      title: "Tagline",
      type: "string",
      group: "brand",
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: "businessDescription",
      title: "Business description",
      type: "text",
      rows: 4,
      group: "brand",
      validation: (rule) => rule.max(500),
    }),
    defineField({
      name: "logo",
      title: "Main logo",
      type: "mediaRef",
      description:
        "Shown at the top of every page. A wide logo on a transparent background works best (SVG or PNG). Leave empty to use the built-in MIRORI wordmark.",
      group: "brand",
      validation: (rule) => rule.custom((value) => validateOptionalDecorativeMediaRef(value)),
    }),
    defineField({
      name: "logoAlt",
      title: "Light logo for dark backgrounds",
      type: "mediaRef",
      description:
        "Shown in the footer, on the coloured background. Leave empty to use the built-in white wordmark.",
      group: "brand",
      validation: (rule) => rule.custom((value) => validateOptionalDecorativeMediaRef(value)),
    }),
    defineField({
      name: "favicon",
      title: "Browser tab icon",
      type: "mediaRef",
      description:
        "The tiny icon in the browser tab. Use a square PNG, at least 192 × 192 pixels. Leave empty to keep the current icon.",
      group: "brand",
      validation: (rule) => rule.custom((value) => validateOptionalDecorativeMediaRef(value)),
    }),
    defineField({
      name: "contactEmail",
      title: "Business email",
      type: "string",
      group: "contact",
      validation: (rule) =>
        rule.custom((value) => {
          if (!value) return true;
          return (
            isValidEmail(value) ||
            "This does not look like an email address. Example: hello@mirori.co.uk"
          );
        }).error(),
    }),
    defineField({
      name: "contactPhone",
      title: "Telephone number",
      type: "string",
      group: "contact",
      validation: (rule) =>
        rule.custom((value) => {
          if (!value) return true;
          return isValidPhone(value) || "Use numbers and spaces only, e.g. +44 7700 900123";
        }),
    }),
    defineField({
      name: "whatsappNumber",
      title: "WhatsApp number",
      type: "string",
      group: "contact",
      description: "Include country code, e.g. +447…",
      validation: (rule) =>
        rule.custom((value) => {
          if (!value) return true;
          return isValidPhone(value) || "Include the country code, e.g. +44 7700 900123";
        }),
    }),
    defineField({
      name: "whatsappUrl",
      title: "WhatsApp link",
      type: "url",
      group: "contact",
      description: "Optional. Leave empty to use the WhatsApp number above.",
      validation: (rule) => webAddress(rule),
    }),
    defineField({
      name: "whatsappDefaultMessage",
      title: "WhatsApp default message",
      type: "string",
      group: "contact",
      description: "Optional. The message already typed when a visitor opens WhatsApp.",
      validation: (rule) => rule.max(300),
    }),
    defineField({
      name: "whatsappPopup",
      title: "WhatsApp message box",
      type: "whatsappPopup",
      group: "contact",
    }),
    defineField({
      name: "address",
      title: "Business address",
      type: "businessAddress",
      group: "contact",
      description: "Optional. Enter it only if visitors may see it.",
    }),
    defineField({
      name: "privacyDetails",
      title: "Details shown in your policies",
      type: "object",
      group: "privacy",
      description:
        "Shown in the contact box of the Privacy Policy and Cookie Policy, together with the legal business name, address, email and phone from the other tabs. Empty details are left out. Enter only facts you have checked.",
      fields: [
        defineField({
          name: "email",
          title: "Email for privacy questions",
          type: "string",
          description: "Leave empty to use the contact email, or hello@mirori.co.uk if there is none.",
          validation: (rule) => rule.email().error("Enter a full email address."),
        }),
        defineField({
          name: "companyNumber",
          title: "Company number",
          type: "string",
          description: "Only for a registered company. It is on the Companies House record.",
          validation: (rule) => rule.max(20),
        }),
        defineField({
          name: "registrationNumber",
          title: "Data protection registration number",
          type: "string",
          description: "From the regulator’s register (ICO), usually starting with Z.",
          validation: (rule) => rule.max(20),
        }),
        defineField({
          name: "enquiryRetention",
          title: "How long enquiries without a booking are kept",
          type: "string",
          description: "e.g. 12 months after our last conversation. Write only what you really do.",
          validation: (rule) => rule.max(120),
        }),
      ],
    }),
    defineField({
      name: "openingHours",
      title: "Opening hours",
      type: "array",
      group: "contact",
      of: [defineArrayMember({ type: "openingHours" })],
    }),
    defineField({
      name: "serviceAreas",
      title: "Business service areas",
      type: "array",
      group: "contact",
      of: [defineArrayMember({ type: "string" })],
      description: "Optional. Places you travel to, e.g. London, Manchester, UK Nationwide.",
    }),
    defineField({
      name: "socialLinks",
      title: "Social media links",
      type: "array",
      group: "social",
      of: [defineArrayMember({ type: "socialLink" })],
    }),
    defineField({
      name: "defaultSeo",
      title: "Default search settings",
      type: "seo",
      hidden: true,
      description:
        "Not used by the website. Hidden so nobody edits it expecting a change; existing values are kept.",
      group: "seo",
    }),
    defineField({
      name: "defaultSocialImage",
      title: "Default image for social media",
      type: "image",
      group: "seo",
      options: { hotspot: true, accept: "image/*" },
      description:
        "Shown when a page without its own image is shared on WhatsApp, Facebook or LinkedIn. Landscape, at least 1200 × 630.",
    }),
    defineField({
      name: "defaultOgImage",
      title: "Older hosted social image",
      type: "r2Media",
      readOnly: true,
      hidden: ({ value }) => !(value as { publicUrl?: string } | undefined)?.publicUrl,
      description: "Kept so sharing still works. Upload an image above to replace it.",
      group: "seo",
    }),
    defineField({
      name: "analytics",
      title: "Google Analytics",
      type: "analyticsConfig",
      hidden: true,
      description:
        "Not used by the website. Hidden so nobody edits it expecting a change; existing values are kept.",
      group: "consent",
    }),
    defineField({
      name: "cookieConsent",
      title: "Cookie consent",
      type: "cookieConsent",
      group: "consent",
    }),
    defineField({
      name: "globalCta",
      title: "Global CTA defaults",
      type: "cta",
      hidden: true,
      description:
        "Not used by the website. Hidden so nobody edits it expecting a change; existing values are kept.",
      group: "seo",
    }),
  ],
  preview: {
    select: { title: "siteName", subtitle: "tagline" },
  },
});
