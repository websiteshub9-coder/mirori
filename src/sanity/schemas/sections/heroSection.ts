import { defineArrayMember, defineField, defineType } from "sanity";

import { sectionBaseFields } from "./sectionFields";

export const heroSection = defineType({
  name: "heroSection",
  title: "Hero",
  type: "object",
  fields: [
    ...sectionBaseFields,
    defineField({
      name: "eyebrow",
      title: "Eyebrow",
      type: "string",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "supportingText",
      title: "Supporting text",
      type: "text",
      rows: 3,
      validation: (rule) => rule.max(240),
    }),
    defineField({
      name: "polaroids",
      title: "Polaroid collage",
      type: "array",
      of: [defineArrayMember({ type: "polaroidFrame" })],
      description:
        "Four independent photos for the hero collage (upper-left, lower-left, main, right-rear). Do not upload a single flattened collage image.",
      validation: (rule) => rule.max(4),
    }),
    defineField({
      name: "media",
      title: "Fallback hero media",
      type: "mediaRef",
      description: "Optional single image if Polaroids are not yet configured.",
    }),
    defineField({
      name: "secondaryCta",
      title: "Secondary CTA",
      type: "cta",
    }),
    defineField({
      name: "trustItems",
      title: "Trust indicators",
      type: "array",
      of: [defineArrayMember({ type: "featureItem" })],
      description:
        "Optional. Only publish verified claims — do not invent event counts or ratings.",
      validation: (rule) => rule.max(4),
    }),
  ],
  preview: {
    select: { title: "heading", visible: "visible" },
    prepare({ title, visible }) {
      return {
        title: title || "Hero",
        subtitle: visible === false ? "Hero · Hidden" : "Hero",
      };
    },
  },
});
