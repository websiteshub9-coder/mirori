import { defineArrayMember, defineField, defineType } from "sanity";

import {
  validateDescriptiveMediaRef,
  validateOptionalDecorativeMediaRef,
} from "../../lib/media-field-validation";
import { isValidEmail, isValidPhone } from "../../lib/validation";

/**
 * Global business + brand configuration (singleton).
 * Business information lives here — do not duplicate on footer/contact unless overridden.
 */
export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site Settings",
  type: "document",
  groups: [
    { name: "brand", title: "Brand", default: true },
    { name: "contact", title: "Contact" },
    { name: "social", title: "Social" },
    { name: "seo", title: "Default SEO" },
    { name: "consent", title: "Consent & analytics" },
    { name: "cta", title: "Global CTA" },
  ],
  fields: [
    defineField({
      name: "siteName",
      title: "Business / site name",
      type: "string",
      group: "brand",
      validation: (rule) => rule.required().max(80),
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
      title: "Logo",
      type: "mediaRef",
      group: "brand",
      description:
        "Primary brand mark. Prefer descriptive alt (e.g. “Mirori”) when the logo conveys the brand name as an image.",
      validation: (rule) => rule.custom((value) => validateDescriptiveMediaRef(value)),
    }),
    defineField({
      name: "logoAlt",
      title: "Alternate logo",
      type: "mediaRef",
      group: "brand",
      description:
        "Optional inverted/light variant for dark backgrounds. Empty alt is fine when decorative alongside a text brand name.",
      validation: (rule) =>
        rule.custom((value) => validateOptionalDecorativeMediaRef(value)),
    }),
    defineField({
      name: "favicon",
      title: "Favicon",
      type: "mediaRef",
      group: "brand",
      description: "Optional. Empty alt is allowed — favicons are not content images.",
      validation: (rule) =>
        rule.custom((value) => validateOptionalDecorativeMediaRef(value)),
    }),
    defineField({
      name: "contactEmail",
      title: "Business email",
      type: "string",
      group: "contact",
      validation: (rule) =>
        rule.custom((value) => {
          if (!value) return true;
          return isValidEmail(value) || "Enter a valid email address.";
        }),
    }),
    defineField({
      name: "contactPhone",
      title: "Telephone number",
      type: "string",
      group: "contact",
      validation: (rule) =>
        rule.custom((value) => {
          if (!value) return true;
          return isValidPhone(value) || "Enter a valid telephone number.";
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
          return isValidPhone(value) || "Enter a valid WhatsApp number.";
        }),
    }),
    defineField({
      name: "whatsappUrl",
      title: "WhatsApp URL",
      type: "url",
      group: "contact",
      description: "Optional full wa.me / WhatsApp link.",
    }),
    defineField({
      name: "whatsappDefaultMessage",
      title: "WhatsApp default message",
      type: "string",
      group: "contact",
      description: "Optional prefilled message for WhatsApp deep links.",
      validation: (rule) => rule.max(300),
    }),
    defineField({
      name: "address",
      title: "Business address",
      type: "businessAddress",
      group: "contact",
      description: "Do not invent a public office address.",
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
      description: "e.g. London, Manchester, UK Nationwide — labels only, not false office claims.",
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
      title: "Default SEO",
      type: "seo",
      group: "seo",
    }),
    defineField({
      name: "defaultOgImage",
      title: "Default Open Graph image",
      type: "r2Media",
      group: "seo",
      description: "Used when a page does not set its own OG image.",
    }),
    defineField({
      name: "analytics",
      title: "Google Analytics",
      type: "analyticsConfig",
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
      group: "cta",
      description: "Fallback enquiry CTA used when a page section omits its own.",
    }),
  ],
  preview: {
    select: { title: "siteName", subtitle: "tagline" },
  },
});
