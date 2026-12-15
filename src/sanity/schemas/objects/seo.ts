import { defineField, defineType } from "sanity";

import {
  validateCanonicalPath,
  validateR2MediaValue,
  type R2MediaValidationValue,
} from "../../lib/validation";

export const seo = defineType({
  name: "seo",
  title: "SEO",
  type: "object",
  fields: [
    defineField({
      name: "metaTitle",
      title: "Meta title",
      type: "string",
      description: "Recommended max 60–70 characters.",
      validation: (rule) => rule.max(70),
    }),
    defineField({
      name: "metaDescription",
      title: "Meta description",
      type: "text",
      rows: 3,
      description: "Recommended max 150–160 characters.",
      validation: (rule) => rule.max(160),
    }),
    defineField({
      name: "canonicalPath",
      title: "Canonical path override",
      type: "string",
      description: "Optional path only, e.g. /about/. Leave empty to use the page URL.",
      validation: (rule) =>
        rule.custom((value) => validateCanonicalPath(typeof value === "string" ? value : null)),
    }),
    defineField({
      name: "ogTitle",
      title: "Open Graph title",
      type: "string",
      description: "Optional. Falls back to meta title when empty.",
      validation: (rule) => rule.max(70),
    }),
    defineField({
      name: "ogDescription",
      title: "Open Graph description",
      type: "text",
      rows: 3,
      description: "Optional. Falls back to meta description when empty.",
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: "ogImage",
      title: "Open Graph image",
      type: "r2Media",
      description:
        "Optional social sharing image (prefer 1200×630). Leave completely empty unless you have R2 media URLs. When set, add descriptive alt text. Not required for a normal Sanity gallery image.",
      validation: (rule) =>
        rule.custom((value) =>
          validateR2MediaValue(value as R2MediaValidationValue | undefined, {
            altMode: "descriptive",
          }),
        ),
    }),
    defineField({
      name: "noIndex",
      title: "Hide from search engines",
      type: "boolean",
      initialValue: false,
    }),
  ],
});
