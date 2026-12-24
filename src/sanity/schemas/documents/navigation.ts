import { defineArrayMember, defineField, defineType } from "sanity";

export const navigation = defineType({
  name: "navigation",
  title: "Top menu",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Name in this CMS",
      type: "string",
      description: "Only you see this. It does not appear on the website.",
      initialValue: "Main navigation",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "primaryItems",
      title: "Menu links",
      type: "array",
      of: [defineArrayMember({ type: "navItem" })],
      description: "Drag to reorder. Turn “Visible” off to hide a link without deleting it.",
    }),
    defineField({
      name: "cta",
      title: "Button in the top menu",
      type: "cta",
    }),
  ],
  preview: {
    select: { title: "title" },
    prepare({ title }) {
      return { title: title || "Navigation" };
    },
  },
});
