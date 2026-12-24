import { defineField, defineType } from "sanity";

/** Blog listing page singleton — chrome for /blog/. */
export const blogIndexPage = defineType({
  name: "blogIndexPage",
  title: "Blog page text",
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
      initialValue: "Blog",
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
      name: "headingAccent",
      title: "Highlighted words in the heading",
      type: "string",
      group: "content",
      description: "A phrase from the heading, shown in the brand gradient.",
      validation: (rule) => rule.max(60),
    }),
    defineField({
      name: "heroMedia",
      title: "Main image",
      type: "mediaRef",
      group: "content",
      description: "Optional. The featured article image is used when this is empty.",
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
      title: "Button (optional)",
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
      return { title: title || "Blog Index Page" };
    },
  },
});
