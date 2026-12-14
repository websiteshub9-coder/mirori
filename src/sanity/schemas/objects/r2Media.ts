import { defineField, defineType } from "sanity";

/**
 * R2 media reference object.
 * Binary files live in Cloudflare R2; Sanity stores metadata + public URL.
 * Custom Studio uploader (presigned URL flow) lands in a later media phase.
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
      description: "e.g. gallery/wedding-2025/hero.jpg — filled by the future uploader.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "publicUrl",
      title: "Public media URL",
      type: "url",
      validation: (rule) => rule.required().uri({ scheme: ["https"] }),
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
      validation: (rule) => rule.required(),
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
      description: "Required for images used on public pages. Describe the visual content.",
      validation: (rule) =>
        rule.custom((value, context) => {
          const parent = context.parent as { mediaType?: string } | undefined;
          if (parent?.mediaType === "image" && !value?.trim()) {
            return "Alt text is required for images.";
          }
          return true;
        }),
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
