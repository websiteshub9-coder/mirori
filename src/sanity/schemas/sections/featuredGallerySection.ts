import { defineArrayMember, defineField, defineType } from "sanity";

import { sectionBaseFields } from "./sectionFields";

export const featuredGallerySection = defineType({
  name: "featuredGallerySection",
  title: "Featured gallery",
  type: "object",
  fields: [
    ...sectionBaseFields,
    defineField({
      name: "items",
      title: "Gallery items",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "galleryItem" }] })],
      description: "Leave empty to show featured published gallery items automatically.",
    }),
    defineField({
      name: "maxItems",
      title: "Max items (auto mode)",
      type: "number",
      initialValue: 6,
      validation: (rule) => rule.min(1).max(24).integer(),
    }),
  ],
  preview: {
    select: { title: "heading", visible: "visible" },
    prepare({ title, visible }) {
      return {
        title: title || "Featured gallery",
        subtitle: visible === false ? "Gallery · Hidden" : "Featured gallery",
      };
    },
  },
});
