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
      validation: (rule) => [
        rule.required().error("Add the text visitors will see."),
        rule.max(80),
      ],
    }),
    defineField({
      name: "value",
      title: "Value",
      type: "string",
      validation: (rule) => [
        rule.required().error("Add a short code, e.g. wedding."),
        rule.max(160),
      ],
    }),
  ],
  preview: {
    select: { title: "label", subtitle: "value" },
  },
});
