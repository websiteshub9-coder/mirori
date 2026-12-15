import { defineField, defineType } from "sanity";

import { validateDescriptiveMediaRef } from "../../lib/media-field-validation";

/**
 * Gallery landing page singleton — hero copy for /gallery/.
 */
export const galleryPage = defineType({
  name: "galleryPage",
  title: "Gallery Page",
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
      initialValue: "Gallery",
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
      description: "Editorial portfolio intro — not social-media feed copy.",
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
      title: "Optional CTA",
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
      return { title: title || "Gallery Page" };
    },
  },
});
