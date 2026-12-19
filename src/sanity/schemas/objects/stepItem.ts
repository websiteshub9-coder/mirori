import { defineField, defineType } from "sanity";

export const stepItem = defineType({
  name: "stepItem",
  title: "Step",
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
      validation: (rule) => rule.required().max(400),
    }),
    defineField({
      name: "stepNumber",
      title: "Step number",
      type: "number",
      validation: (rule) => rule.min(1).max(20).integer(),
      description: "Optional. Steps display in list order; this number is shown in the marker.",
    }),
    defineField({
      name: "iconKey",
      title: "Icon",
      type: "string",
      description: "Optional icon shown with the step on experience-style pages.",
      options: {
        list: [
          { title: "Platform / step on", value: "platform" },
          { title: "Spin / motion", value: "spin" },
          { title: "Camera", value: "camera" },
          { title: "Share", value: "share" },
          { title: "Sparkle", value: "sparkle" },
        ],
      },
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "description", stepNumber: "stepNumber" },
    prepare({ title, subtitle, stepNumber }) {
      return {
        title: stepNumber ? `${stepNumber}. ${title || "Step"}` : title || "Step",
        subtitle,
      };
    },
  },
});
