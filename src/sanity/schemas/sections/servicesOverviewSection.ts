import { defineArrayMember, defineField, defineType } from "sanity";

import { sectionBaseFields } from "./sectionFields";

export const servicesOverviewSection = defineType({
  name: "servicesOverviewSection",
  title: "Services overview",
  type: "object",
  fields: [
    ...sectionBaseFields,
    defineField({
      name: "services",
      title: "Services",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "service" }] })],
      description: "Select up to four core services. Order here controls display order.",
      validation: (rule) => rule.max(8),
    }),
  ],
  preview: {
    select: { title: "heading", visible: "visible" },
    prepare({ title, visible }) {
      return {
        title: title || "Services overview",
        subtitle: visible === false ? "Services · Hidden" : "Services overview",
      };
    },
  },
});
