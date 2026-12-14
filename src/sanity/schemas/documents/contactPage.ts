import { defineField, defineType } from "sanity";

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
    { name: "content", title: "Content", default: true },
    { name: "form", title: "Enquiry form" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Heading",
      type: "string",
      group: "content",
      initialValue: "Contact",
      validation: (rule) => rule.max(100),
    }),
    defineField({
      name: "eyebrow",
      title: "Eyebrow",
      type: "string",
      group: "content",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "introduction",
      title: "Introduction",
      type: "text",
      rows: 4,
      group: "content",
      validation: (rule) => rule.max(500),
    }),
    defineField({
      name: "heroMedia",
      title: "Hero image",
      type: "mediaRef",
      group: "content",
    }),
    defineField({
      name: "formHeading",
      title: "Form heading",
      type: "string",
      group: "form",
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: "useSiteContactDetails",
      title: "Use contact details from Site Settings",
      type: "boolean",
      group: "content",
      initialValue: true,
      description: "Recommended — avoids duplicating email, phone, WhatsApp, and address.",
    }),
    defineField({
      name: "showSocialLinks",
      title: "Show social links from Site Settings",
      type: "boolean",
      group: "content",
      initialValue: true,
    }),
    defineField({
      name: "enquiryFormIntro",
      title: "Enquiry form introduction",
      type: "text",
      rows: 3,
      group: "form",
      validation: (rule) => rule.max(400),
    }),
    defineField({
      name: "successMessage",
      title: "Success message",
      type: "text",
      rows: 3,
      group: "form",
      validation: (rule) => rule.max(300),
      description: "Shown after a successful enquiry submission.",
    }),
    defineField({
      name: "privacyNotice",
      title: "Privacy notice",
      type: "richTextSimple",
      group: "form",
      description: "Short notice near the form. Link to the privacy policy. Draft text is not legal advice.",
    }),
    defineField({
      name: "mapEmbedUrl",
      title: "Map embed URL",
      type: "url",
      group: "content",
      description: "Optional. Only add when Mirori supplies an approved embed URL. No invented locations.",
    }),
    defineField({
      name: "cta",
      title: "Secondary CTA",
      type: "cta",
      group: "content",
    }),
    defineField({
      name: "seo",
      title: "SEO",
      type: "seo",
      group: "seo",
    }),
  ],
  preview: {
    select: { title: "title" },
    prepare({ title }) {
      return { title: title || "Contact Page" };
    },
  },
});
