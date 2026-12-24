import { defineArrayMember, defineField, defineType } from "sanity";

import { sectionBaseFields } from "./sectionFields";

export const testimonialsSection = defineType({
  name: "testimonialsSection",
  title: "Reviews",
  type: "object",
  fields: [
    ...sectionBaseFields,
    defineField({
      name: "testimonials",
      title: "Reviews",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "testimonial" }] })],
      description:
        "Select testimonials to show in the homepage carousel (drag to reorder). Leave empty to auto-load featured approved testimonials. Remove a reference or unpublish/unapprove a testimonial document to hide it.",
    }),
    defineField({
      name: "maxItems",
      title: "How many to show automatically",
      type: "number",
      initialValue: 6,
      description:
        "When no testimonials are referenced, load up to this many featured approved items for the carousel.",
      validation: (rule) => rule.min(1).max(12).integer(),
    }),
  ],
  preview: {
    select: { title: "heading", visible: "visible" },
    prepare({ title, visible }) {
      return {
        title: title || "Testimonials",
        subtitle: visible === false ? "Testimonials · Hidden" : "Testimonials carousel",
      };
    },
  },
});
