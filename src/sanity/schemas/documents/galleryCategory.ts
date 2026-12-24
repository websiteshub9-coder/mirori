import { defineField, defineType } from "sanity";

import { validateDescriptiveMediaRef } from "../../lib/media-field-validation";

/**
 * Reusable gallery categories — managed in Studio without code changes.
 */
export const galleryCategory = defineType({
  name: "galleryCategory",
  title: "Gallery category",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Name",
      type: "string",
      validation: (rule) => [rule.required().error("Add a title before publishing."), rule.max(80)],
    }),
    defineField({
      name: "slug",
      title: "Page address",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required().error("Click “Generate” to create the page address."),
      description:
        "Generated from the name. Changing it does not affect which photos are assigned.",
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      rows: 3,
      validation: (rule) => rule.max(300),
      description: "Optional. Shown under the gallery filters while this category is selected.",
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
      description: "Filters are shown in ascending order after “All”.",
    }),
    defineField({
      name: "visible",
      title: "Visible in gallery filters",
      type: "boolean",
      initialValue: true,
      description:
        "Turn off to hide this filter. Its photos stay visible under “All”. Filters with no approved photos are hidden automatically.",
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
      title: "Search engine settings",
      type: "seo",
    }),
  ],
  orderings: [
    {
      title: "Display order",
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
