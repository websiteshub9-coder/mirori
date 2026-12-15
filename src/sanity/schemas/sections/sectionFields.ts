import { defineField } from "sanity";

/** Shared fields for every typed page section. */
export const sectionBaseFields = [
  defineField({
    name: "visible",
    title: "Show on website",
    type: "boolean",
    initialValue: true,
    description: "Turn off to hide this section without deleting it.",
  }),
  defineField({
    name: "heading",
    title: "Section heading",
    type: "string",
    validation: (rule) => rule.max(120),
    description: "Main heading visitors see for this section.",
  }),
  defineField({
    name: "description",
    title: "Supporting text",
    type: "text",
    rows: 3,
    validation: (rule) => rule.max(400),
    description: "Short paragraph under the heading.",
  }),
  defineField({
    name: "cta",
    title: "Button / link",
    type: "cta",
    description: "Optional call-to-action for this section.",
  }),
];
