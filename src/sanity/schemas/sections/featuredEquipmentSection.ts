import { defineArrayMember, defineField, defineType } from "sanity";

import { sectionBaseFields } from "./sectionFields";

export const featuredEquipmentSection = defineType({
  name: "featuredEquipmentSection",
  title: "Featured equipment",
  type: "object",
  fields: [
    ...sectionBaseFields,
    defineField({
      name: "items",
      title: "Equipment items",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "equipmentItem" }] })],
      description: "Leave empty to show featured available equipment automatically.",
    }),
    defineField({
      name: "maxItems",
      title: "How many to show automatically",
      type: "number",
      initialValue: 4,
      validation: (rule) => rule.min(1).max(12).integer(),
    }),
  ],
  preview: {
    select: { title: "heading", visible: "visible" },
    prepare({ title, visible }) {
      return {
        title: title || "Featured equipment",
        subtitle: visible === false ? "Equipment · Hidden" : "Featured equipment",
      };
    },
  },
});
