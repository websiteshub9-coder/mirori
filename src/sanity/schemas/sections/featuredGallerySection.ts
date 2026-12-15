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
      title: "Featured gallery photographs",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "galleryItem" }] })],
      description:
        "Leave empty to automatically display approved photographs from the Gallery. Select photographs here to curate the homepage display.",
    }),
    defineField({
      name: "enableAutoRotation",
      title: "Automatic photograph rotation",
      type: "boolean",
      initialValue: true,
      description:
        "When enabled, Polaroid frames gently crossfade through the selected (or automatically fetched) photographs.",
    }),
    defineField({
      name: "maxItems",
      title: "Max photographs (pool size)",
      type: "number",
      initialValue: 12,
      description:
        "How many approved Gallery photographs to pull into the homepage rotation pool when selection is empty (or to cap a manual selection).",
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
