import { defineField, defineType } from "sanity";

import { EXPERIENCE_ICON_OPTIONS } from "./experienceIconOptions";

export const featureItem = defineType({
  name: "featureItem",
  title: "Feature",
  type: "object",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (rule) => [rule.required().error("Add a title before publishing."), rule.max(80)],
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      rows: 3,
      validation: (rule) => rule.max(300),
    }),
    defineField({
      name: "iconKey",
      title: "Icon",
      type: "string",
      description: "Optional icon shown with this item on experience pages. Empty shows a sparkle.",
      options: { list: [...EXPERIENCE_ICON_OPTIONS] },
      validation: (rule) => rule.max(40),
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "description" },
  },
});
