import { defineField, defineType } from "sanity";

import { validateRequiredDescriptiveMediaRef } from "../../lib/media-field-validation";

/**
 * Individual Polaroid in the homepage hero collage.
 * Each frame is its own media element — never flatten into a single composite image.
 */
export const polaroidFrame = defineType({
  name: "polaroidFrame",
  title: "Collage photo",
  type: "object",
  fields: [
    defineField({
      name: "slot",
      title: "Collage slot",
      type: "string",
      options: {
        list: [
          { title: "Upper left (~-9°)", value: "upperLeft" },
          { title: "Lower left (~+7°)", value: "lowerLeft" },
          { title: "Main centre (~-3°)", value: "main" },
          { title: "Right rear (~+8°)", value: "rightRear" },
        ],
        layout: "radio",
      },
      validation: (rule) => rule.required().warning("Choose where this photo goes, or it stays hidden."),
    }),
    defineField({
      name: "media",
      title: "Photo",
      type: "mediaRef",
      description: "The frame stays hidden until it has a photo. Describe the photo in the box below it.",
      validation: (rule) =>
        rule.custom((value) => validateRequiredDescriptiveMediaRef(value)),
    }),
    defineField({
      name: "caption",
      title: "Handwritten caption",
      type: "string",
      description: "Shown in the Polaroid bottom area (e.g. Mirori Moments ♡ on the main photo).",
      validation: (rule) => rule.max(40),
    }),
  ],
  preview: {
    select: { title: "slot", subtitle: "caption" },
    prepare({ title, subtitle }) {
      return {
        title: title || "Polaroid",
        subtitle: subtitle || "Hero collage frame",
      };
    },
  },
});
