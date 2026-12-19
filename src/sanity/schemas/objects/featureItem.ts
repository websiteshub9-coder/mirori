import { defineField, defineType } from "sanity";

export const featureItem = defineType({
  name: "featureItem",
  title: "Feature",
  type: "object",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (rule) => rule.required().max(80),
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
      title: "Icon key",
      type: "string",
      description:
        "Optional frontend icon identifier: motion, share, team, location, camera, sparkle, spin, platform. Unknown keys show a sparkle. Not free-form HTML.",
      validation: (rule) => rule.max(40),
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "description" },
  },
});
