import { defineArrayMember, defineField, defineType } from "sanity";

import { sectionBaseFields } from "./sectionFields";

export const whyChooseSection = defineType({
  name: "whyChooseSection",
  title: "Why choose Mirori",
  type: "object",
  fields: [
    ...sectionBaseFields,
    defineField({
      name: "items",
      title: "Reasons",
      type: "array",
      of: [defineArrayMember({ type: "featureItem" })],
      validation: (rule) => rule.min(1).max(8),
    }),
    defineField({
      name: "media",
      title: "Supporting media",
      type: "mediaRef",
      description:
        "Optional. Not shown on the current homepage benefits cards — safe to leave empty. Upload only if you plan a future layout that uses a side image.",
    }),
  ],
  preview: {
    select: { title: "heading", visible: "visible" },
    prepare({ title, visible }) {
      return {
        title: title || "Why choose Mirori",
        subtitle: visible === false ? "Why choose · Hidden" : "Why Mirori · Benefits",
      };
    },
  },
});
