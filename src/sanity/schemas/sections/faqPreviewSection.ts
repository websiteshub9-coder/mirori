import { defineArrayMember, defineField, defineType } from "sanity";

import { sectionBaseFields } from "./sectionFields";

export const faqPreviewSection = defineType({
  name: "faqPreviewSection",
  title: "FAQ preview",
  type: "object",
  fields: [
    ...sectionBaseFields,
    defineField({
      name: "faqs",
      title: "FAQs",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "faq" }] })],
      description: "Leave empty to show featured published FAQs automatically.",
    }),
    defineField({
      name: "maxItems",
      title: "How many to show automatically",
      type: "number",
      initialValue: 5,
      validation: (rule) => rule.min(1).max(12).integer(),
    }),
  ],
  preview: {
    select: { title: "heading", visible: "visible" },
    prepare({ title, visible }) {
      return {
        title: title || "FAQ preview",
        subtitle: visible === false ? "FAQs · Hidden" : "FAQ preview",
      };
    },
  },
});
