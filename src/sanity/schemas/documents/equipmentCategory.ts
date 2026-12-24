import { defineField, defineType } from "sanity";

import { validateDescriptiveMediaRef } from "../../lib/media-field-validation";

/**
 * Reusable equipment catalogue categories.
 * Managed in Studio — no code changes required to add/rename categories.
 */
export const equipmentCategory = defineType({
  name: "equipmentCategory",
  title: "Equipment category",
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
      description:
        "Click “Generate” to create it from the title. Avoid changing it on a live page: old links to it stop working.",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required().error("Click “Generate” to create the page address."),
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
      title: "Image",
      type: "mediaRef",
      description: "Optional. When uploaded, add descriptive alt text.",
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
      title: "Visible in catalogue",
      type: "boolean",
      initialValue: true,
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
