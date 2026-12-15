import { defineField, defineType } from "sanity";

/**
 * Unified media reference for content documents.
 * Sanity Studio uploads are the supported editor path until the R2 uploader ships.
 * R2 (`r2Media`) remains the long-term production delivery contract.
 */
export const mediaRef = defineType({
  name: "mediaRef",
  title: "Media",
  type: "object",
  fields: [
    defineField({
      name: "source",
      title: "Media source",
      type: "string",
      options: {
        list: [
          {
            title: "Sanity upload (current CMS workflow)",
            value: "sanity",
          },
          {
            title: "Cloudflare R2 (production media pipeline)",
            value: "r2",
          },
        ],
        layout: "radio",
      },
      initialValue: "sanity",
      validation: (rule) => rule.required(),
      description:
        "Use Sanity upload for day-to-day editing. Switch to R2 once the dedicated media pipeline is connected.",
    }),
    defineField({
      name: "r2",
      title: "R2 media",
      type: "r2Media",
      hidden: ({ parent }) => parent?.source !== "r2",
      description: "Filled by the future R2 uploader. Manual entry is for migration only.",
    }),
    defineField({
      name: "sanityImage",
      title: "Image",
      type: "image",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "Alt text",
          type: "string",
          validation: (rule) => rule.required().warning(),
        }),
      ],
      hidden: ({ parent }) => parent?.source !== "sanity",
      description: "Upload from Studio. Add clear alt text for accessibility and SEO.",
    }),
  ],
  validation: (rule) =>
    rule.custom((value) => {
      // Empty / untouched media is allowed. Required usage belongs on the
      // document/section field via `rule.required()` (e.g. gallery item media).
      if (!value || typeof value !== "object") return true;
      const media = value as {
        source?: string;
        r2?: { publicUrl?: string; objectKey?: string };
        sanityImage?: { asset?: { _ref?: string } };
      };
      const hasSanityAsset = Boolean(media.sanityImage?.asset?._ref);
      const hasR2 =
        Boolean(media.r2?.publicUrl?.trim()) && Boolean(media.r2?.objectKey?.trim());
      const hasAnyPayload = hasSanityAsset || hasR2 || Boolean(media.r2);

      // Studio may initialise `{ source: "sanity" }` before an upload — treat as empty.
      if (!hasAnyPayload) return true;

      if (media.source === "r2") {
        if (!hasR2) {
          return "Complete the R2 media fields (object key and public URL), or switch source to Sanity upload.";
        }
      }
      if (media.source === "sanity" || !media.source) {
        if (!hasSanityAsset) {
          return "Upload an image, or switch source to R2 if you already have production media URLs.";
        }
      }
      return true;
    }),
  preview: {
    select: {
      source: "source",
      r2Title: "r2.originalFilename",
      r2Key: "r2.objectKey",
      sanityAsset: "sanityImage.asset",
      alt: "sanityImage.alt",
    },
    prepare({ source, r2Title, r2Key, alt }) {
      if (source === "sanity") {
        return { title: alt || "Sanity image", subtitle: "Studio upload" };
      }
      return {
        title: r2Title || r2Key || "R2 media",
        subtitle: "Cloudflare R2",
      };
    },
  },
});
