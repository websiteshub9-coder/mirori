import { defineField, defineType } from "sanity";

import { sectionBaseFields } from "./sectionFields";

export const enquirySection = defineType({
  name: "enquirySection",
  title: "Enquiry / quote form",
  type: "object",
  fields: [
    ...sectionBaseFields,
    defineField({
      name: "formIntro",
      title: "Form intro",
      type: "text",
      rows: 2,
      description: "Optional short note above the form fields.",
      validation: (rule) => rule.max(240),
    }),
  ],
  preview: {
    select: { title: "heading", visible: "visible" },
    prepare({ title, visible }) {
      return {
        title: title || "Enquiry section",
        subtitle: visible === false ? "Enquiry · Hidden" : "Homepage enquiry form",
      };
    },
  },
});
