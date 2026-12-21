import { defineField, defineType } from "sanity";

/** Blog listing page singleton — chrome for /blog/. */
export const blogIndexPage = defineType({
  name: "blogIndexPage",
  title: "Blog Index Page",
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Internal title",
      type: "string",
      initialValue: "Blog",
      group: "content",
    }),
    defineField({
      name: "eyebrow",
      title: "Eyebrow",
      type: "string",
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
      title: "Highlighted phrase",
      type: "string",
      group: "content",
      description: "A phrase from the heading, shown in the brand gradient.",
      validation: (rule) => rule.max(60),
    }),
    defineField({
      name: "heroMedia",
      title: "Hero image",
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
      title: "Optional CTA",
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
    select: { title: "heading" },
    prepare({ title }) {
      return { title: title || "Blog Index Page" };
    },
  },
});
