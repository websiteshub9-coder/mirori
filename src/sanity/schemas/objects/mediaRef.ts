import { defineField, defineType } from "sanity";

import { validateMediaRefValue, type MediaRefValidationValue } from "../../lib/validation";

type MediaRefParent =
  | {
      source?: string;
      r2?: { publicUrl?: string };
    }
  | undefined;

/** True only for records saved with a hosted file address before Studio uploads were used. */
export function hasLegacyHostedFile(parent: MediaRefParent): boolean {
  return Boolean(parent?.r2?.publicUrl?.trim());
}

/**
 * Image used by every page and list. Editors only ever see the native Sanity upload.
 *
 * `source` and `r2` stay in the schema, hidden, so older records keep validating and
 * rendering. An uploaded image always wins over them (see resolveMediaRef).
 *
 * Alt text is not enforced here: each parent field decides whether its image is meaningful
 * or decorative, so optional images never block publishing.
 */
export const mediaRef = defineType({
  name: "mediaRef",
  title: "Image",
  type: "object",
  fields: [
    defineField({
      name: "sanityImage",
      title: "Upload or replace image",
      type: "image",
      options: { hotspot: true, accept: "image/*" },
      description:
        "Drag a photo here or click Upload. Use the crop button to choose the part that must always stay visible.",
      fields: [
        defineField({
          name: "alt",
          title: "Describe the image (alt text)",
          type: "string",
          description:
            "One short sentence for people who cannot see it and for Google, e.g. “Bride and groom on a 360 photo booth”. Leave empty only if the image is pure decoration.",
        }),
      ],
    }),
    defineField({
      name: "source",
      title: "Storage",
      type: "string",
      initialValue: "sanity",
      hidden: true,
    }),
    defineField({
      name: "r2",
      title: "Older hosted file",
      type: "r2Media",
      readOnly: true,
      hidden: ({ parent }) => !hasLegacyHostedFile(parent as MediaRefParent),
      description: "Kept so this page still works. Upload an image above to replace it.",
    }),
  ],
  validation: (rule) =>
    rule.custom((value) =>
      validateMediaRefValue(value as MediaRefValidationValue | undefined, {
        requirePayload: false,
        altMode: "skip",
      }),
    ),
  preview: {
    select: {
      image: "sanityImage",
      alt: "sanityImage.alt",
      asset: "sanityImage.asset",
      legacy: "r2.originalFilename",
    },
    prepare({ image, alt, asset, legacy }) {
      return {
        title: alt || legacy || (asset ? "Image without a description" : "No image yet"),
        media: asset ? image : undefined,
      };
    },
  },
});
