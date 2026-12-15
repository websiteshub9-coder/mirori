import { defineField, defineType } from "sanity";

import { validateDescriptiveMediaRef } from "../../lib/media-field-validation";

/**
 * Catalogue landing page singleton — hero copy for /equipment/.
 */
export const equipmentCataloguePage = defineType({
  name: "equipmentCataloguePage",
  title: "Equipment Catalogue Page",
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Internal title",
      type: "string",
      initialValue: "Equipment & Supplies",
      group: "content",
    }),
    defineField({
      name: "eyebrow",
      title: "Eyebrow",
      type: "string",
      group: "content",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "heading",
      title: "Heading",
      type: "string",
      group: "content",
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: "introduction",
      title: "Introduction",
      type: "text",
      rows: 4,
      group: "content",
      validation: (rule) => rule.max(400),
      description: "Enquiry-led catalogue intro — not ecommerce store copy.",
    }),
    defineField({
      name: "heroMedia",
      title: "Supporting image",
      type: "mediaRef",
      group: "content",
      description: "Optional. When uploaded, add descriptive alt text.",
      validation: (rule) => rule.custom((value) => validateDescriptiveMediaRef(value)),
    }),
    defineField({
      name: "cta",
      title: "Primary enquiry CTA",
      type: "cta",
      group: "content",
    }),
    defineField({
      name: "seo",
      title: "SEO",
      type: "seo",
      group: "seo",
    }),
  ],
  preview: {
    select: { title: "heading" },
    prepare({ title }) {
      return { title: title || "Equipment Catalogue Page" };
    },
  },
});
