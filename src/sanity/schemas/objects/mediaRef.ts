import { defineField, defineType } from "sanity";

import {
  validateMediaRefValue,
  type MediaRefValidationValue,
} from "../../lib/validation";

/**
 * Unified media reference for content documents.
 * Sanity Studio uploads are the supported editor path until the R2 uploader ships.
 * R2 (`r2Media`) remains the long-term production delivery contract.
 *
 * Nested R2 fields stay optional when source is Sanity. Completely empty mediaRefs
 * are valid for optional slots (poster, secondary images). Required slots add
 * `requirePayload` via the document field validation.
 *
 * Alt text is NOT enforced on the object type itself — parent fields choose
 * descriptive vs allowEmpty so optional unused media does not block publish,
 * and we avoid duplicate errors on both the media object and nested alt field.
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
            title: "Sanity upload (current CMS workflow — recommended)",
            value: "sanity",
          },
          {
            title: "Cloudflare R2 (only when the R2 media pipeline is connected)",
            value: "r2",
          },
        ],
        layout: "radio",
      },
      initialValue: "sanity",
      validation: (rule) => rule.required(),
      description:
        "Use Sanity upload for day-to-day gallery and page images. Choose Cloudflare R2 only for real R2 object keys and public URLs.",
    }),
    defineField({
      name: "r2",
      title: "R2 media",
      type: "r2Media",
      hidden: ({ parent }) => parent?.source !== "r2",
      description:
        "Shown only when Media source is Cloudflare R2. Leave unused for Sanity uploads.",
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
          description:
            "Describe what the photo shows for accessibility. Leave empty only for decorative images (renders as alt=\"\"). Meaningful public images are validated on the parent media field.",
        }),
      ],
      hidden: ({ parent }) => parent?.source !== "sanity",
      description:
        "Upload from Studio. Add descriptive alt text for meaningful photos; empty alt is for decorative images only.",
    }),
  ],
  validation: (rule) =>
    rule.custom((value) =>
      // Structure / R2 completeness only — alt policy lives on parent fields.
      validateMediaRefValue(value as MediaRefValidationValue | undefined, {
        requirePayload: false,
        altMode: "skip",
      }),
    ),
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
