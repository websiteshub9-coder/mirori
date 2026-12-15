import { defineField, defineType } from "sanity";

import { validateR2MediaValue } from "../../lib/validation";

/**
 * R2 media reference object.
 * Binary files live in Cloudflare R2; Sanity stores metadata + public URL.
 * Completely empty values are valid (optional nests under Sanity uploads / SEO).
 * Once any R2 field is filled, object key + https URL + media type are required.
 */
export const r2Media = defineType({
  name: "r2Media",
  title: "R2 Media",
  type: "object",
  fields: [
    defineField({
      name: "objectKey",
      title: "R2 object key",
      type: "string",
      description:
        "e.g. gallery/wedding-2025/hero.jpg — filled by the future uploader. Required only when using R2.",
    }),
    defineField({
      name: "publicUrl",
      title: "Public media URL",
      type: "url",
      description: "Required only when using R2. Must be https.",
    }),
    defineField({
      name: "mediaType",
      title: "Media type",
      type: "string",
      options: {
        list: [
          { title: "Image", value: "image" },
          { title: "Video", value: "video" },
        ],
        layout: "radio",
      },
      description: "Required only when using R2.",
    }),
    defineField({
      name: "originalFilename",
      title: "Original filename",
      type: "string",
    }),
    defineField({
      name: "mimeType",
      title: "MIME type",
      type: "string",
    }),
    defineField({
      name: "fileSize",
      title: "File size (bytes)",
      type: "number",
      validation: (rule) => rule.min(0),
    }),
    defineField({
      name: "width",
      title: "Width",
      type: "number",
      validation: (rule) => rule.min(1),
    }),
    defineField({
      name: "height",
      title: "Height",
      type: "number",
      validation: (rule) => rule.min(1),
    }),
    defineField({
      name: "durationSeconds",
      title: "Duration (seconds)",
      type: "number",
      hidden: ({ parent }) => parent?.mediaType !== "video",
      validation: (rule) => rule.min(0),
    }),
    defineField({
      name: "altText",
      title: "Alt text",
      type: "string",
      description:
        "Required for meaningful R2 images on public pages. Leave empty only for decorative images. Describe the visual content — do not invent details.",
    }),
    defineField({
      name: "caption",
      title: "Caption",
      type: "string",
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "string",
    }),
    defineField({
      name: "uploadedAt",
      title: "Upload date",
      type: "datetime",
    }),
    defineField({
      name: "sourceUrl",
      title: "Source URL",
      type: "url",
    }),
    defineField({
      name: "licenceType",
      title: "Licence type",
      type: "string",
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
    }),
    defineField({
      name: "clientApprovalStatus",
      title: "Client approval",
      type: "string",
      options: {
        list: [
          { title: "Pending", value: "pending" },
          { title: "Approved", value: "approved" },
          { title: "Rejected", value: "rejected" },
        ],
      },
      initialValue: "pending",
    }),
  ],
  validation: (rule) =>
    rule.custom((value) =>
      // Structure only — parent fields choose descriptive vs allowEmpty alt policy.
      validateR2MediaValue(
        value as
          | {
              objectKey?: string;
              publicUrl?: string;
              mediaType?: string;
              altText?: string;
              originalFilename?: string;
              mimeType?: string;
            }
          | undefined,
        { altMode: "skip" },
      ),
    ),
  preview: {
    select: {
      title: "originalFilename",
      subtitle: "objectKey",
      mediaType: "mediaType",
    },
    prepare({ title, subtitle, mediaType }) {
      return {
        title: title || subtitle || "R2 media",
        subtitle: [mediaType, subtitle].filter(Boolean).join(" · "),
      };
    },
  },
});
