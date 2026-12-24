import { defineArrayMember, defineField, defineType } from "sanity";

import { validateHeroFallbackMediaRef } from "../../lib/media-field-validation";
import { sectionBaseFields } from "./sectionFields";

export const heroSection = defineType({
  name: "heroSection",
  title: "Photo collage",
  type: "object",
  fields: [
    ...sectionBaseFields,
    defineField({
      name: "eyebrow",
      title: "Small heading above the title",
      type: "string",
      description: "The short line in small capitals above the main heading.",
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
      title: "Collage photos",
      type: "array",
      of: [defineArrayMember({ type: "polaroidFrame" })],
      description:
        "Up to four photos for the Polaroid collage (upper-left, lower-left, main, right-rear). Upload separate photos — do not use one pre-composited collage image. Ideal ~1200×1600 portrait or ~1600×1200 landscape per frame.",
      validation: (rule) => rule.max(4),
    }),
    defineField({
      name: "media",
      title: "Backup image",
      type: "mediaRef",
      description:
        "Optional. Only used when collage photos are empty. Leave blank when Hero collage photos are set — unused fallback images do not block publishing. If this image is shown publicly, add descriptive alt text.",
      validation: (rule) =>
        rule.custom((value, context) => {
          const parent = context.parent as { polaroids?: unknown } | undefined;
          return validateHeroFallbackMediaRef(value, parent?.polaroids);
        }),
    }),
    defineField({
      name: "secondaryCta",
      title: "Secondary button",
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
        title: title || "Photo collage",
        subtitle:
          visible === false ? "Photo collage · Hidden" : "Photo collage · Shown on the website",
      };
    },
  },
});
