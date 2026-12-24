import { defineField, defineType } from "sanity";

/**
 * Privacy, cookie, and similar legal pages.
 * Draft CMS text is not legal advice and has not been legally reviewed unless Mirori confirms otherwise.
 */
export const legalPage = defineType({
  name: "legalPage",
  title: "Policy",
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "seo", title: "Search engine settings" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      group: "content",
      validation: (rule) => [
        rule.required().error("Add a title before publishing."),
        rule.max(120),
      ],
    }),
    defineField({
      name: "slug",
      title: "Page address",
      type: "slug",
      description:
        "Use privacy-policy and cookie-policy for those two pages. Any other policy, e.g. terms-and-conditions, appears at /legal/ followed by this address. Add a link to it in Footer.",
      group: "content",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required().error("Click “Generate” to create the page address."),
    }),
    defineField({
      name: "pageType",
      title: "Page type",
      type: "string",
      group: "content",
      options: {
        list: [
          { title: "Privacy policy", value: "privacy" },
          { title: "Cookie policy", value: "cookies" },
          { title: "Other", value: "other" },
        ],
      },
    }),
    defineField({
      name: "eyebrow",
      title: "Small text above the title",
      type: "string",
      group: "content",
      placeholder: "Your privacy",
      validation: (rule) => rule.max(40),
    }),
    defineField({
      name: "introduction",
      title: "Introduction",
      type: "text",
      rows: 3,
      group: "content",
      description: "Optional. A short summary shown above the policy.",
      validation: (rule) => rule.max(600),
    }),
    defineField({
      name: "body",
      title: "Page content",
      type: "policyText",
      group: "content",
      description:
        "Every “Large heading” starts a numbered section and appears in the list “On this page”. Use “Medium heading” inside a section. The + button adds the cookie list, or a box that fills itself in. To start from the complete standard text, open the menu beside Publish and choose “Use the standard text”. Click Publish to update the website; until then only your team sees the draft. Policies should be checked by a legal professional.",
    }),
    defineField({
      name: "bodyPlain",
      title: "Body (legacy plain text)",
      type: "text",
      rows: 10,
      group: "content",
      hidden: true,
    }),
    defineField({
      name: "effectiveDate",
      title: "Effective date",
      type: "date",
      group: "content",
    }),
    defineField({
      name: "lastUpdated",
      title: "Last updated",
      type: "date",
      group: "content",
    }),
    defineField({
      name: "reviewNote",
      title: "Internal review note",
      type: "string",
      group: "content",
      description: "Studio-only note (e.g. “Draft — awaiting legal review”). Not shown publicly.",
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: "seo",
      title: "Search engine settings",
      type: "seo",
      group: "seo",
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "pageType", reviewNote: "reviewNote" },
    prepare({ title, subtitle, reviewNote }) {
      return {
        title: title || "Legal page",
        subtitle: [subtitle, reviewNote].filter(Boolean).join(" · "),
      };
    },
  },
});
