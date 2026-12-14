import { defineField, defineType } from "sanity";

export const specificationItem = defineType({
  name: "specificationItem",
  title: "Specification",
  type: "object",
  fields: [
    defineField({
      name: "label",
      title: "Label",
      type: "string",
      validation: (rule) => rule.required().max(80),
    }),
    defineField({
      name: "value",
      title: "Value",
      type: "string",
      validation: (rule) => rule.required().max(160),
    }),
  ],
  preview: {
    select: { title: "label", subtitle: "value" },
  },
});
