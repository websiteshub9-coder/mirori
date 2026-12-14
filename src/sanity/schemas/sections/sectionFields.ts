import { defineField } from "sanity";

/** Shared fields for every typed page section. */
export const sectionBaseFields = [
  defineField({
    name: "visible",
    title: "Visible",
    type: "boolean",
    initialValue: true,
    description: "Hidden sections stay in the CMS but are not rendered on the public site.",
  }),
  defineField({
    name: "heading",
    title: "Heading",
    type: "string",
    validation: (rule) => rule.max(120),
  }),
  defineField({
    name: "description",
    title: "Description",
    type: "text",
    rows: 3,
    validation: (rule) => rule.max(400),
  }),
  defineField({
    name: "cta",
    title: "Section CTA",
    type: "cta",
  }),
];
