import { defineField, defineType } from "sanity";

import { validateMediaRefValue } from "../../lib/validation";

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
      validation: (rule) => rule.max(120),
      description: "Optional display title. Prefer meaningful alt text on the media.",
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
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "reference",
      group: "content",
      to: [{ type: "galleryCategory" }],
      weak: true,
    }),
    defineField({
      name: "media",
      title: "Media",
      type: "mediaRef",
      group: "media",
      validation: (rule) =>
        rule.required().custom((value) =>
          validateMediaRefValue(
            value as
              | {
                  source?: string;
                  r2?: {
                    objectKey?: string;
                    publicUrl?: string;
                    mediaType?: string;
                    altText?: string;
                  };
                  sanityImage?: { asset?: { _ref?: string }; alt?: string };
                }
              | undefined,
            { requirePayload: true },
          ),
        ),
      description:
        "Upload an image here (Sanity upload — recommended). Recommended ~1600×1200 or larger. Add clear alt text on the image. Only switch to Cloudflare R2 when that pipeline is connected.",
    }),
    defineField({
      name: "posterImage",
      title: "Video poster / thumbnail",
      type: "mediaRef",
      group: "media",
      description:
        "Optional. Recommended when the main media is video. Leave empty for ordinary image items. Sanity uploads do not need any R2 fields.",
      validation: (rule) =>
        rule.custom((value) =>
          validateMediaRefValue(
            value as
              | {
                  source?: string;
                  r2?: {
                    objectKey?: string;
                    publicUrl?: string;
                    mediaType?: string;
                    altText?: string;
                  };
                  sanityImage?: { asset?: { _ref?: string }; alt?: string };
                }
              | undefined,
            { requirePayload: false },
          ),
        ),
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
      description: "Featured items can appear on the homepage gallery section.",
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
    prepare({ title, category, approvalStatus, featured, mediaType }) {
      const bits = [
        approvalStatus,
        category,
        mediaType === "video" ? "video" : "image",
        featured ? "featured" : null,
      ].filter(Boolean);
      return {
        title: title || "Gallery item",
        subtitle: bits.join(" · "),
      };
    },
  },
});
