import { defineField, defineType } from "sanity";

import {
  validateDescriptiveMediaRef,
  validateRequiredDescriptiveMediaRef,
} from "../../lib/media-field-validation";

/**
 * Editorial gallery portfolio item.
 * Images are primary; video is supported via mediaRef + optional poster.
 */
export const galleryItem = defineType({
  name: "galleryItem",
  title: "Gallery Item",
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "media", title: "Media" },
    { name: "rights", title: "Rights & approval" },
    { name: "relations", title: "Related" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      group: "content",
      validation: (rule) => rule.required().max(120),
      description:
        "Shown in the gallery lightbox and used to label the photo for screen readers and search.",
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      group: "content",
      options: { source: "title", maxLength: 96 },
      description: "Optional. Useful for future deep links; the main gallery page does not require it.",
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      rows: 3,
      group: "content",
      validation: (rule) => rule.max(400),
      description: "Optional longer description. Included in gallery search.",
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "reference",
      group: "content",
      to: [{ type: "galleryCategory" }],
      weak: true,
      description: "Used by the gallery filters. Manage categories under Gallery categories.",
    }),
    defineField({
      name: "media",
      title: "Media",
      type: "mediaRef",
      group: "media",
      validation: (rule) =>
        rule.required().custom((value) => validateRequiredDescriptiveMediaRef(value)),
      description:
        "Upload an image here (Sanity upload — recommended). Recommended ~1600×1200 or larger. Add clear alt text on the image. Only switch to Cloudflare R2 when that pipeline is connected.",
    }),
    defineField({
      name: "posterImage",
      title: "Video poster / thumbnail",
      type: "mediaRef",
      group: "media",
      description:
        "Optional. Recommended when the main media is video. Leave empty for ordinary image items. If set, add descriptive alt text. Sanity uploads do not need any R2 fields.",
      validation: (rule) =>
        rule.custom((value) => validateDescriptiveMediaRef(value)),
    }),
    defineField({
      name: "altText",
      title: "Alt text override",
      type: "string",
      group: "media",
      description: "Optional override. Prefer alt text on the media record itself.",
      validation: (rule) => rule.max(160),
    }),
    defineField({
      name: "caption",
      title: "Caption",
      type: "string",
      group: "media",
      validation: (rule) => rule.max(200),
      description: "Short line shown under the photo in the lightbox.",
    }),
    defineField({
      name: "cardShape",
      title: "Shape in the gallery grid",
      type: "string",
      group: "media",
      options: {
        list: [
          { title: "Automatic (recommended)", value: "auto" },
          { title: "Portrait (4:5)", value: "portrait" },
          { title: "Tall (2:3)", value: "tall" },
          { title: "Square", value: "square" },
          { title: "Landscape (4:3)", value: "landscape" },
        ],
        layout: "radio",
      },
      initialValue: "auto",
      description:
        "How the photo is cropped in the gallery grid. Automatic varies the shapes for an editorial rhythm. The lightbox always shows the full, uncropped photo; set the image hotspot to keep the subject in frame.",
    }),
    defineField({
      name: "eventType",
      title: "Event type",
      type: "string",
      group: "content",
      options: {
        list: [
          { title: "Wedding", value: "wedding" },
          { title: "Corporate", value: "corporate" },
          { title: "Birthday", value: "birthday" },
          { title: "Party", value: "party" },
          { title: "Festival", value: "festival" },
          { title: "Other", value: "other" },
        ],
      },
    }),
    defineField({
      name: "eventDate",
      title: "Event date",
      type: "date",
      group: "content",
      description: "Optional. Only publish dates Mirori has approved for public display.",
    }),
    defineField({
      name: "locationLabel",
      title: "Location label",
      type: "string",
      group: "content",
      description: "Optional display label (city/region). Not a claim of a physical office.",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "location",
      title: "Location (legacy string)",
      type: "string",
      group: "content",
      hidden: true,
    }),
    defineField({
      name: "featured",
      title: "Featured",
      type: "boolean",
      group: "content",
      initialValue: false,
      description:
        "Featured items are preferred by the homepage gallery. To feature photos on the Gallery page, pick them under Gallery Page → Featured collection.",
    }),
    defineField({
      name: "sortOrder",
      title: "Display order",
      type: "number",
      group: "content",
      initialValue: 0,
      validation: (rule) => rule.integer(),
      description: "Lower numbers appear first in the gallery.",
    }),
    defineField({
      name: "approvalStatus",
      title: "Approval status",
      type: "string",
      group: "rights",
      options: {
        list: [
          { title: "Draft", value: "draft" },
          { title: "Pending approval", value: "pending" },
          { title: "Approved", value: "approved" },
          { title: "Rejected", value: "rejected" },
        ],
      },
      initialValue: "draft",
      description: "Only Approved items appear on the public website.",
    }),
    defineField({
      name: "sourceUrl",
      title: "Source URL",
      type: "url",
      group: "rights",
    }),
    defineField({
      name: "licenceType",
      title: "Licence",
      type: "string",
      group: "rights",
      options: {
        list: [
          { title: "Owned", value: "owned" },
          { title: "Client supplied", value: "client-supplied" },
          { title: "Stock licensed", value: "stock-licensed" },
          { title: "Unknown", value: "unknown" },
          { title: "Other", value: "other" },
        ],
      },
    }),
    defineField({
      name: "attribution",
      title: "Attribution",
      type: "string",
      group: "rights",
      validation: (rule) => rule.max(160),
    }),
    defineField({
      name: "relatedService",
      title: "Related service",
      type: "reference",
      group: "relations",
      to: [{ type: "service" }],
      weak: true,
      description: "Optional. The lightbox links to this experience page.",
    }),
    defineField({
      name: "seo",
      title: "SEO",
      type: "seo",
      group: "seo",
      description: "Optional. Reserved for future item pages; not required for the main gallery.",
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
    select: {
      title: "title",
      category: "category.title",
      approvalStatus: "approvalStatus",
      featured: "featured",
      mediaType: "media.r2.mediaType",
      media: "media.sanityImage",
    },
    prepare({ title, category, approvalStatus, featured, mediaType, media }) {
      const bits = [
        approvalStatus,
        category,
        mediaType === "video" ? "video" : "image",
        featured ? "featured" : null,
      ].filter(Boolean);
      return {
        title: title || "Gallery item",
        subtitle: bits.join(" · "),
        media,
      };
    },
  },
});
