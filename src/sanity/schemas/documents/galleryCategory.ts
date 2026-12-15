import { defineField, defineType } from "sanity";

import { validateDescriptiveMediaRef } from "../../lib/media-field-validation";

/**
 * Reusable gallery categories — managed in Studio without code changes.
 */
export const galleryCategory = defineType({
  name: "galleryCategory",
  title: "Gallery Category",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Name",
      type: "string",
      validation: (rule) => rule.required().max(80),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      rows: 3,
      validation: (rule) => rule.max(300),
    }),
    defineField({
      name: "image",
      title: "Thumbnail",
      type: "mediaRef",
      description:
        "Optional category image for Studio or future UI use. Add descriptive alt text when uploaded.",
      validation: (rule) => rule.custom((value) => validateDescriptiveMediaRef(value)),
    }),
    defineField({
      name: "sortOrder",
      title: "Display order",
      type: "number",
      initialValue: 0,
      validation: (rule) => rule.integer(),
    }),
    defineField({
      name: "visible",
      title: "Visible in gallery filters",
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "relatedService",
      title: "Related service",
      type: "reference",
      to: [{ type: "service" }],
      weak: true,
      description: "Optional — helps editors associate a category with an experience.",
    }),
    defineField({
      name: "seo",
      title: "SEO",
      type: "seo",
    }),
  ],
  orderings: [
    {
      title: "Sort order",
      name: "sortOrderAsc",
      by: [
        { field: "sortOrder", direction: "asc" },
        { field: "title", direction: "asc" },
      ],
    },
  ],
  preview: {
    select: { title: "title", subtitle: "description" },
  },
});
