import { defineField, defineType } from "sanity";

import { sectionBaseFields } from "./sectionFields";

export const brandIntroSection = defineType({
  name: "brandIntroSection",
  title: "Brand introduction",
  type: "object",
  fields: [
    ...sectionBaseFields.filter((field) => field.name !== "cta"),
    defineField({
      name: "eyebrow",
      title: "Highlighted line",
      type: "string",
      description: 'e.g. "by Mirori." — rendered with brand emphasis.',
      validation: (rule) => rule.max(80),
    }),
  ],
  preview: {
    select: { title: "heading", visible: "visible" },
    prepare({ title, visible }) {
      return {
        title: title || "Brand introduction",
        subtitle: visible === false ? "Brand intro · Hidden" : "Brand introduction",
      };
    },
  },
});
