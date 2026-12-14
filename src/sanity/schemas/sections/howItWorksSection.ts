import { defineArrayMember, defineField, defineType } from "sanity";

import { sectionBaseFields } from "./sectionFields";

export const howItWorksSection = defineType({
  name: "howItWorksSection",
  title: "How it works",
  type: "object",
  fields: [
    ...sectionBaseFields,
    defineField({
      name: "steps",
      title: "Steps",
      type: "array",
      of: [defineArrayMember({ type: "stepItem" })],
      validation: (rule) => rule.min(1).max(6),
      description: "Typically three clear steps.",
    }),
  ],
  preview: {
    select: { title: "heading", visible: "visible" },
    prepare({ title, visible }) {
      return {
        title: title || "How it works",
        subtitle: visible === false ? "How it works · Hidden" : "How it works",
      };
    },
  },
});
