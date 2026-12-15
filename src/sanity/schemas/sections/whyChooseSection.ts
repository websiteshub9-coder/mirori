import { defineArrayMember, defineField, defineType } from "sanity";

import { validateOptionalDecorativeMediaRef } from "../../lib/media-field-validation";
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
        "Optional. Not shown on the current homepage benefits cards — safe to leave empty. Empty alt is allowed for unused or decorative media; add a description only if you plan to display this image.",
      validation: (rule) =>
        rule.custom((value) => validateOptionalDecorativeMediaRef(value)),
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
