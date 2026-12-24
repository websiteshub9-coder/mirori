import { defineArrayMember, defineField, defineType } from "sanity";

import { validateDescriptiveMediaRef } from "../../lib/media-field-validation";

/**
 * Location / service-area pages (London, Manchester, UK Nationwide).
 * Do not invent physical office addresses or false local-presence claims.
 * Public API `/api/content/service-areas` maps to this document type.
 */
export const locationPage = defineType({
  name: "locationPage",
  title: "Location",
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "relations", title: "Related content" },
    { name: "seo", title: "Search engine settings" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Name",
      type: "string",
      group: "content",
      validation: (rule) => [
        rule.required().error("Add a title before publishing."),
        rule.max(100),
      ],
    }),
    defineField({
      name: "slug",
      title: "Page address",
      type: "slug",
      description:
        "Click “Generate” to create it from the title. Avoid changing it on a live page: old links to it stop working.",
      group: "content",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required().error("Click “Generate” to create the page address."),
    }),
    defineField({
      name: "introduction",
      title: "Introduction",
      type: "text",
      rows: 4,
      group: "content",
      validation: (rule) => rule.max(500),
    }),
    defineField({
      name: "summary",
      title: "Summary (legacy)",
      type: "text",
      rows: 3,
      group: "content",
      hidden: true,
    }),
    defineField({
      name: "body",
      title: "Page content",
      type: "richText",
      group: "content",
      description: "Describe coverage and service offering. Do not invent office addresses.",
    }),
    defineField({
      name: "heroMedia",
      title: "Main image",
      type: "mediaRef",
      group: "content",
      description: "Optional. When uploaded, add descriptive alt text.",
      validation: (rule) => rule.custom((value) => validateDescriptiveMediaRef(value)),
    }),
    defineField({
      name: "images",
      title: "Images",
      type: "array",
      group: "content",
      of: [
        defineArrayMember({
          type: "mediaRef",
          validation: (rule) => rule.custom((value) => validateDescriptiveMediaRef(value)),
        }),
      ],
    }),
    defineField({
      name: "relevantServices",
      title: "Relevant services",
      type: "array",
      group: "relations",
      of: [defineArrayMember({ type: "reference", to: [{ type: "service" }] })],
    }),
    defineField({
      name: "faqs",
      title: "FAQs",
      type: "array",
      group: "relations",
      of: [defineArrayMember({ type: "reference", to: [{ type: "faq" }] })],
    }),
    defineField({
      name: "galleryItems",
      title: "Selected work",
      type: "array",
      group: "relations",
      of: [defineArrayMember({ type: "reference", to: [{ type: "galleryItem" }] })],
      description: "Optional references to approved gallery items.",
    }),
    defineField({
      name: "eyebrow",
      title: "Small heading above the title",
      type: "string",
      description: "The short line in small capitals above the main heading.",
      group: "content",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "cta",
      title: "Button",
      type: "cta",
      group: "content",
    }),
    defineField({
      name: "sortOrder",
      title: "Display order",
      type: "number",
      group: "content",
      initialValue: 0,
      validation: (rule) => rule.integer(),
    }),
    defineField({
      name: "seo",
      title: "Search engine settings",
      type: "seo",
      group: "seo",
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
    select: { title: "title", subtitle: "introduction" },
  },
});
