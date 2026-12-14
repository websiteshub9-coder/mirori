import { defineArrayMember, defineField, defineType } from "sanity";

import { sectionBaseFields } from "./sectionFields";

export const testimonialsSection = defineType({
  name: "testimonialsSection",
  title: "Testimonials",
  type: "object",
  fields: [
    ...sectionBaseFields,
    defineField({
      name: "testimonials",
      title: "Testimonials",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "testimonial" }] })],
      description: "Only reference approved testimonials. Leave empty to use featured approved items.",
    }),
    defineField({
      name: "maxItems",
      title: "Max items (auto mode)",
      type: "number",
      initialValue: 3,
      validation: (rule) => rule.min(1).max(12).integer(),
    }),
  ],
  preview: {
    select: { title: "heading", visible: "visible" },
    prepare({ title, visible }) {
      return {
        title: title || "Testimonials",
        subtitle: visible === false ? "Testimonials · Hidden" : "Testimonials",
      };
    },
  },
});
