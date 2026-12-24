import { defineArrayMember, defineField, defineType } from "sanity";

import { sectionBaseFields } from "./sectionFields";

export const featuredGallerySection = defineType({
  name: "featuredGallerySection",
  title: "Featured gallery",
  type: "object",
  fields: [
    ...sectionBaseFields,
    defineField({
      name: "eyebrow",
      title: "Small heading above the title",
      type: "string",
      description: 'Small label above the heading (e.g. "Our Gallery").',
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "items",
      title: "Pinned gallery photographs (optional)",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "galleryItem" }] })],
      description:
        "Optional. Leave empty for a fully automatic pool of approved Gallery photographs. If you pin photographs here, they appear first; remaining slots still auto-fill from newly approved Gallery items.",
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
        "Total homepage rotation pool size. Set this higher than any pinned photographs (recommended 8–12) so newly approved Gallery uploads can still join the collage automatically.",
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
