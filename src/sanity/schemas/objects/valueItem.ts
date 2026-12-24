import { defineField, defineType } from "sanity";

import { EXPERIENCE_ICON_OPTIONS } from "./experienceIconOptions";

export const valueItem = defineType({
  name: "valueItem",
  title: "Value",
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
      validation: (rule) => rule.max(400),
    }),
    defineField({
      name: "iconKey",
      title: "Icon",
      type: "string",
      description: "Optional line icon shown above the value. A sparkle is used when empty.",
      options: { list: [...EXPERIENCE_ICON_OPTIONS] },
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "description" },
  },
});
