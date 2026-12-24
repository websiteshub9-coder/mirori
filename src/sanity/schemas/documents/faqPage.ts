import { defineField, defineType } from "sanity";

/** FAQ listing page singleton — chrome for /faq/. */
export const faqPage = defineType({
  name: "faqPage",
  title: "FAQ page text",
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "seo", title: "Search engine settings" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Name in this CMS",
      type: "string",
      description: "Only you see this. It does not appear on the website.",
      initialValue: "FAQ",
      group: "content",
    }),
    defineField({
      name: "eyebrow",
      title: "Small heading above the title",
      type: "string",
      description: "The short line in small capitals above the main heading.",
      group: "content",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "heading",
      title: "Heading",
      type: "string",
      group: "content",
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: "introduction",
      title: "Introduction",
      type: "text",
      rows: 4,
      group: "content",
      validation: (rule) => rule.max(400),
    }),
    defineField({
      name: "cta",
      title: "Button at the bottom of the page",
      type: "cta",
      group: "content",
    }),
    defineField({
      name: "seo",
      title: "Search engine settings",
      type: "seo",
      group: "seo",
    }),
  ],
  preview: {
    select: { title: "heading" },
    prepare({ title }) {
      return { title: title || "FAQ Page" };
    },
  },
});
