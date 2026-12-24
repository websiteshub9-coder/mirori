import { defineField, defineType } from "sanity";

import { EXPERIENCE_ICON_OPTIONS } from "./experienceIconOptions";

export const stepItem = defineType({
  name: "stepItem",
  title: "Step",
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
      validation: (rule) => [
        rule.required().warning("Visitors will only see the title. Describe this step in a sentence."),
        rule.max(400),
      ],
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
      description: "Optional. Leave empty for the standard look. Some pages show numbers instead of icons.",
      options: { list: [...EXPERIENCE_ICON_OPTIONS] },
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
