import { defineField, defineType } from "sanity";

/**
 * Unified media reference for content documents.
 * Prefer R2 (`r2Media`) in production. Sanity assets are allowed for local/dev
 * scaffolding until the Studio → R2 uploader ships. One content contract for both.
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
          { title: "Cloudflare R2 (production)", value: "r2" },
          { title: "Sanity asset (development only)", value: "sanity" },
        ],
        layout: "radio",
      },
      initialValue: "r2",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "r2",
      title: "R2 media",
      type: "r2Media",
      hidden: ({ parent }) => parent?.source !== "r2",
    }),
    defineField({
      name: "sanityImage",
      title: "Sanity image",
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
      description: "Temporary development asset. Replace with R2 before launch.",
    }),
  ],
  validation: (rule) =>
    rule.custom((value) => {
      if (!value || typeof value !== "object") return "Media is required.";
      const media = value as {
        source?: string;
        r2?: { publicUrl?: string; objectKey?: string };
        sanityImage?: { asset?: { _ref?: string } };
      };
      if (media.source === "r2") {
        if (!media.r2?.publicUrl || !media.r2?.objectKey) {
          return "Complete the R2 media fields (object key and public URL).";
        }
      }
      if (media.source === "sanity") {
        if (!media.sanityImage?.asset?._ref) {
          return "Upload a Sanity image or switch source to R2.";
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
    },
    prepare({ source, r2Title, r2Key }) {
      if (source === "sanity") {
        return { title: "Sanity asset", subtitle: "Development media" };
      }
      return {
        title: r2Title || r2Key || "R2 media",
        subtitle: "Cloudflare R2",
      };
    },
  },
});
