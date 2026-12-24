import { defineArrayMember, defineField, defineType } from "sanity";

import { sectionBaseFields } from "./sectionFields";

export const servicesOverviewSection = defineType({
  name: "servicesOverviewSection",
  title: "Service panels at the top",
  type: "object",
  fields: [
    ...sectionBaseFields,
    defineField({
      name: "services",
      title: "Four primary services",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "service" }] })],
      description:
        "These panels always appear first on the homepage (directly under the navbar). Order here controls left-to-right panel order. Prefer keeping exactly four services.",
      validation: (rule) => rule.min(1).max(8),
    }),
  ],
  preview: {
    select: { title: "heading", visible: "visible" },
    prepare({ title, visible }) {
      return {
        title: title || "Primary service panels",
        subtitle:
          visible === false
            ? "Service panels · Hidden"
            : "Service panels · Always first on homepage",
      };
    },
  },
});
