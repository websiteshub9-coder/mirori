import { defineField, defineType } from "sanity";

/** Selectable form option (value + label) for the contact enquiry form. */
export const enquiryOption = defineType({
  name: "enquiryOption",
  title: "Enquiry option",
  type: "object",
  fields: [
    defineField({
      name: "value",
      title: "Value",
      type: "string",
      description: "A short code for your records: lowercase words joined with hyphens, e.g. corporate-event. Visitors do not see it.",
      validation: (rule) =>
        rule
          .required()
          .max(80)
          .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
            name: "slug",
            invert: false,
          }),
    }),
    defineField({
      name: "label",
      title: "Label",
      type: "string",
      validation: (rule) => [
        rule.required().error("Add the text visitors will see."),
        rule.max(120),
      ],
    }),
  ],
  preview: {
    select: { title: "label", subtitle: "value" },
  },
});
