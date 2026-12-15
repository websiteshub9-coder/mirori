import { defineArrayMember, defineField, defineType } from "sanity";

import { validateDescriptiveMediaRef } from "../../lib/media-field-validation";

/**
 * Location / service-area pages (London, Manchester, UK Nationwide).
 * Do not invent physical office addresses or false local-presence claims.
 * Public API `/api/content/service-areas` maps to this document type.
 */
export const locationPage = defineType({
  name: "locationPage",
  title: "Location Page",
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "relations", title: "Related" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Name",
      type: "string",
      group: "content",
      validation: (rule) => rule.required().max(100),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      group: "content",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required(),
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
      title: "Location-specific content",
      type: "richText",
      group: "content",
      description: "Describe coverage and service offering. Do not invent office addresses.",
    }),
    defineField({
      name: "heroMedia",
      title: "Hero media",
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
      title: "Eyebrow",
      type: "string",
      group: "content",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "cta",
      title: "CTA",
      type: "cta",
      group: "content",
    }),
    defineField({
      name: "sortOrder",
      title: "Sort order",
      type: "number",
      group: "content",
      initialValue: 0,
      validation: (rule) => rule.integer(),
    }),
    defineField({
      name: "seo",
      title: "SEO",
      type: "seo",
      group: "seo",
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
    select: { title: "title", subtitle: "introduction" },
  },
});
