import { defineField, defineType } from "sanity";

export const blogCategory = defineType({
  name: "blogCategory",
  title: "Blog category",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (rule) => [rule.required().error("Add a title before publishing."), rule.max(80)],
    }),
    defineField({
      name: "slug",
      title: "Page address",
      type: "slug",
      description:
        "Click “Generate” to create it from the title. Avoid changing it on a live page: old links to it stop working.",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required().error("Click “Generate” to create the page address."),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      rows: 3,
      validation: (rule) => rule.max(300),
    }),
    defineField({
      name: "seo",
      title: "Search engine settings",
      type: "seo",
    }),
  ],
  preview: {
    select: { title: "title" },
  },
});
