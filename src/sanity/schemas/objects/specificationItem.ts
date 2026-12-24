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
        rule.required().warning("This line stays hidden until you add its name, e.g. Width."),
        rule.max(80),
      ],
    }),
    defineField({
      name: "value",
      title: "Value",
      type: "string",
      validation: (rule) => [
        rule.required().warning("This line stays hidden until you add its value, e.g. 2 metres."),
        rule.max(160),
      ],
    }),
  ],
  preview: {
    select: { title: "label", subtitle: "value" },
  },
});
