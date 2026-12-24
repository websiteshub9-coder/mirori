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
        "Must be privacy-policy or cookie-policy. The website only has pages for these two; ask your developer to add another.",
      group: "content",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => [
        rule.required().error("Click “Generate” to create the page address."),
        rule
          .custom((value) =>
            !value?.current || ["privacy-policy", "cookie-policy"].includes(value.current)
              ? true
              : "The website has no page at this address, so this policy will not be visible.",
          )
          .warning(),
      ],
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
      title: "Page content",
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
