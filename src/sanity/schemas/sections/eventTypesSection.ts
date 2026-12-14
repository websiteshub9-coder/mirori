import { defineArrayMember, defineField, defineType } from "sanity";

import { sectionBaseFields } from "./sectionFields";

export const eventTypesSection = defineType({
  name: "eventTypesSection",
  title: "Event types",
  type: "object",
  fields: [
    ...sectionBaseFields,
    defineField({
      name: "items",
      title: "Event types",
      type: "array",
      of: [defineArrayMember({ type: "featureItem" })],
      validation: (rule) => rule.min(1).max(12),
    }),
  ],
  preview: {
    select: { title: "heading", visible: "visible" },
    prepare({ title, visible }) {
      return {
        title: title || "Event types",
        subtitle: visible === false ? "Event types · Hidden" : "Event types",
      };
    },
  },
});
