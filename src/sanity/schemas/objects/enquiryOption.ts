import { defineField, defineType } from "sanity";

/** Selectable form option (value + label) for the contact enquiry form. */
export const enquiryOption = defineType({
  name: "enquiryOption",
  title: "Enquiry option",
  type: "object",
  fields: [
    defineField({
      name: "label",
      title: "Text visitors choose",
      type: "string",
      validation: (rule) => [
        rule.required().warning("This choice stays hidden until you add its text."),
        rule.max(120),
      ],
    }),
    defineField({
      name: "value",
      title: "Short code (optional)",
      type: "string",
      description: "For your records only; visitors do not see it. Leave empty and it is made from the text above.",
      validation: (rule) => rule.max(80),
    }),
  ],
  preview: {
    select: { title: "label", subtitle: "value" },
  },
});
