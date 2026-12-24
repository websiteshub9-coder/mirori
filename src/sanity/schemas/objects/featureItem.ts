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
      validation: (rule) => [rule.required().warning("This item stays hidden until you add a title."), rule.max(80)],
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
      description: "Optional. Leave empty for the standard look. Some pages show numbers instead of icons.",
      options: { list: [...EXPERIENCE_ICON_OPTIONS] },
      validation: (rule) => rule.max(40),
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "description" },
  },
});
