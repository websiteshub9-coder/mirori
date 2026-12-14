import { defineArrayMember, defineField, defineType } from "sanity";

export const navigation = defineType({
  name: "navigation",
  title: "Navigation",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Internal title",
      type: "string",
      initialValue: "Main navigation",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "primaryItems",
      title: "Main navigation items",
      type: "array",
      of: [defineArrayMember({ type: "navItem" })],
      description: "Drag to reorder. Nested items appear as dropdowns on the frontend.",
    }),
    defineField({
      name: "cta",
      title: "Header CTA",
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
