import { defineArrayMember, defineField, defineType } from "sanity";

import {
  DEFAULT_BUDGET_RANGES,
  DEFAULT_DISCOVERY_SOURCES,
  DEFAULT_EVENT_TYPES,
  DEFAULT_HIRE_DURATIONS,
  DEFAULT_SERVICE_INTERESTS,
} from "@/lib/enquiries/form-options";
import { validateOptionalDecorativeMediaRef } from "../../lib/media-field-validation";

/**
 * Contact / enquiry page singleton.
 * Never store email provider secrets or private API keys here.
 * Prefer siteSettings for canonical email/phone/WhatsApp/address.
 */
export const contactPage = defineType({
  name: "contactPage",
  title: "Contact Page",
  type: "document",
  groups: [
    { name: "intro", title: "Page Introduction", default: true },
    { name: "formIntro", title: "Form Introduction" },
    { name: "options", title: "Select Options" },
    { name: "messages", title: "Success & Validation" },
    { name: "reassurance", title: "Reassurance Points" },
    { name: "contact", title: "Contact Information" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Document title",
      type: "string",
      group: "intro",
      initialValue: "Contact",
      validation: (rule) => rule.max(100),
      description: "Studio / SEO fallback title.",
    }),
    defineField({
      name: "eyebrow",
      title: "Eyebrow",
      type: "string",
      group: "intro",
      initialValue: "START YOUR ENQUIRY",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "headingLead",
      title: "Heading — first line",
      type: "string",
      group: "intro",
      initialValue: "Tell us about",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "headingAccent",
      title: "Heading — accent / italic portion",
      type: "string",
      group: "intro",
      initialValue: "your event.",
      validation: (rule) => rule.max(80),
      description: "Rendered with Mirori accent italic treatment.",
    }),
    defineField({
      name: "introduction",
      title: "Introduction",
      type: "text",
      rows: 4,
      group: "intro",
      initialValue:
        "Share a few details about your wedding, celebration or corporate event and the Mirori team will help you choose the right experience.",
      validation: (rule) => rule.max(500),
    }),
    defineField({
      name: "heroMedia",
      title: "Optional decorative image",
      type: "mediaRef",
      group: "intro",
      description:
        "Optional. Empty alt is allowed for decorative images. Leave empty if unused.",
      validation: (rule) =>
        rule.custom((value) => validateOptionalDecorativeMediaRef(value)),
    }),
    defineField({
      name: "formHeading",
      title: "Form heading",
      type: "string",
      group: "formIntro",
      initialValue: "EVENT ENQUIRY",
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: "enquiryFormIntro",
      title: "Form supporting description",
      type: "text",
      rows: 3,
      group: "formIntro",
      initialValue: "Tell us a little about your plans.",
      validation: (rule) => rule.max(400),
    }),
    defineField({
      name: "formSupportingText",
      title: "Form hint text",
      type: "text",
      rows: 2,
      group: "formIntro",
      initialValue: "The more details you share, the better we can tailor your quote.",
      validation: (rule) => rule.max(240),
    }),
    defineField({
      name: "submitLabel",
      title: "Submit button label",
      type: "string",
      group: "formIntro",
      initialValue: "SEND MY ENQUIRY",
      validation: (rule) => rule.max(60),
    }),
    defineField({
      name: "submitHint",
      title: "Submit supporting text",
      type: "string",
      group: "formIntro",
      initialValue: "We'll be in touch to discuss your event.",
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: "privacyConsentLabel",
      title: "Privacy consent statement",
      type: "text",
      rows: 3,
      group: "formIntro",
      initialValue:
        "I agree to Mirori contacting me about my enquiry, in line with the Privacy Policy.",
      validation: (rule) => rule.max(300),
    }),
    defineField({
      name: "privacyPolicyUrl",
      title: "Privacy Policy URL",
      type: "url",
      group: "formIntro",
      initialValue: "https://mirori.co.uk/privacy-policy/",
      validation: (rule) =>
        rule.uri({ scheme: ["http", "https"] }),
    }),
    defineField({
      name: "eventTypeOptions",
      title: "Event type options",
      type: "array",
      group: "options",
      of: [defineArrayMember({ type: "enquiryOption" })],
      initialValue: DEFAULT_EVENT_TYPES,
    }),
    defineField({
      name: "serviceInterestOptions",
      title: "Service interest options",
      type: "array",
      group: "options",
      of: [defineArrayMember({ type: "enquiryOption" })],
      initialValue: DEFAULT_SERVICE_INTERESTS,
    }),
    defineField({
      name: "hireDurationOptions",
      title: "Hire duration options",
      type: "array",
      group: "options",
      of: [defineArrayMember({ type: "enquiryOption" })],
      initialValue: DEFAULT_HIRE_DURATIONS,
    }),
    defineField({
      name: "budgetRangeOptions",
      title: "Budget range options",
      type: "array",
      group: "options",
      of: [defineArrayMember({ type: "enquiryOption" })],
      initialValue: DEFAULT_BUDGET_RANGES,
    }),
    defineField({
      name: "discoverySourceOptions",
      title: "How did you find Mirori? options",
      type: "array",
      group: "options",
      of: [defineArrayMember({ type: "enquiryOption" })],
      initialValue: DEFAULT_DISCOVERY_SOURCES,
    }),
    defineField({
      name: "successHeading",
      title: "Success heading",
      type: "string",
      group: "messages",
      initialValue: "THANK YOU FOR YOUR ENQUIRY",
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: "successMessage",
      title: "Success message",
      type: "text",
      rows: 3,
      group: "messages",
      initialValue:
        "Your details have been received. The Mirori team will be in touch to discuss your event.",
      validation: (rule) => rule.max(400),
    }),
    defineField({
      name: "errorMessage",
      title: "General submission error",
      type: "text",
      rows: 2,
      group: "messages",
      initialValue: "We could not send your enquiry. Please try again shortly.",
      validation: (rule) => rule.max(240),
    }),
    defineField({
      name: "reassurancePoints",
      title: "Reassurance points",
      type: "array",
      group: "reassurance",
      of: [defineArrayMember({ type: "featureItem" })],
      validation: (rule) => rule.max(6),
      initialValue: [
        {
          title: "PERSONAL SERVICE",
          description: "We'll help you find the right experience for your event.",
          iconKey: "sparkle",
        },
        {
          title: "TAILORED QUOTES",
          description: "Every enquiry is reviewed based on your event requirements.",
          iconKey: "premium",
        },
        {
          title: "FRIENDLY GUIDANCE",
          description: "Not sure what you need? Tell us about your plans and we'll help.",
          iconKey: "team",
        },
      ],
    }),
    defineField({
      name: "useSiteContactDetails",
      title: "Use contact details from Site Settings",
      type: "boolean",
      group: "contact",
      initialValue: true,
      description: "Recommended — avoids duplicating email, phone, WhatsApp, and address.",
    }),
    defineField({
      name: "showSocialLinks",
      title: "Show social links from Site Settings",
      type: "boolean",
      group: "contact",
      initialValue: true,
    }),
    defineField({
      name: "privacyNotice",
      title: "Additional privacy notice",
      type: "richTextSimple",
      group: "messages",
      description: "Optional short notice below the form. Draft text is not legal advice.",
    }),
    defineField({
      name: "mapEmbedUrl",
      title: "Map embed URL",
      type: "url",
      group: "contact",
      description: "Optional. Only add when Mirori supplies an approved embed URL.",
    }),
    defineField({
      name: "cta",
      title: "Secondary CTA",
      type: "cta",
      group: "intro",
    }),
    defineField({
      name: "seo",
      title: "SEO",
      type: "seo",
      group: "seo",
    }),
  ],
  preview: {
    select: { title: "title", eyebrow: "eyebrow" },
    prepare({ title, eyebrow }) {
      return {
        title: title || "Contact Page",
        subtitle: eyebrow || "Event enquiry",
      };
    },
  },
});
