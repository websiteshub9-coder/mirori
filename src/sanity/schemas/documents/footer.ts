import { defineArrayMember, defineField, defineType } from "sanity";

import { validateOptionalDecorativeMediaRef } from "../../lib/media-field-validation";

/**
 * Footer singleton. Contact/social can override siteSettings when needed;
 * prefer siteSettings as the source of truth for business details.
 */
export const footer = defineType({
  name: "footer",
  title: "Footer",
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "nav", title: "Links" },
    { name: "legal", title: "Policies and copyright" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Name in this CMS",
      type: "string",
      description: "Only you see this. It does not appear on the website.",
      initialValue: "Site footer",
      group: "content",
    }),
    defineField({
      name: "description",
      title: "Footer description",
      type: "text",
      rows: 3,
      group: "content",
      validation: (rule) => rule.max(300),
    }),
    defineField({
      name: "logo",
      title: "Footer logo",
      type: "mediaRef",
      description:
        "Optional. Leave empty to use the light logo from Website settings, or the built-in white wordmark.",
      group: "content",
      validation: (rule) => rule.custom((value) => validateOptionalDecorativeMediaRef(value)),
    }),
    defineField({
      name: "navigationGroups",
      title: "Link columns",
      type: "array",
      group: "nav",
      of: [defineArrayMember({ type: "footerNavGroup" })],
    }),
    defineField({
      name: "showContactDetails",
      title: "Show contact details from site settings",
      type: "boolean",
      initialValue: true,
      group: "content",
    }),
    defineField({
      name: "showSocialLinks",
      title: "Show social links from site settings",
      type: "boolean",
      initialValue: true,
      group: "content",
    }),
    defineField({
      name: "legalLinks",
      title: "Policy links",
      type: "array",
      group: "legal",
      of: [defineArrayMember({ type: "link" })],
      description: "Privacy, cookies, and similar.",
    }),
    defineField({
      name: "copyrightText",
      title: "Copyright text",
      type: "string",
      group: "legal",
      description: "e.g. © Mirori. All rights reserved.",
      validation: (rule) => rule.max(160),
    }),
  ],
  preview: {
    select: { title: "title" },
    prepare({ title }) {
      return { title: title || "Footer" };
    },
  },
});
