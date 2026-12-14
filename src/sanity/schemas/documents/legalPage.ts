import { defineField, defineType } from "sanity";

/**
 * Privacy, cookie, and similar legal pages.
 * Draft CMS text is not legal advice and has not been legally reviewed unless Mirori confirms otherwise.
 */
export const legalPage = defineType({
  name: "legalPage",
  title: "Legal Page",
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      group: "content",
      validation: (rule) => rule.required().max(120),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      group: "content",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required(),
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
      name: "body",
      title: "Body",
      type: "richText",
      group: "content",
      description: "Do not invent legal claims. Mark drafts clearly until counsel reviews.",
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
      title: "SEO",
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
