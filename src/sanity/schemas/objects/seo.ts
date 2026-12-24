import { defineField, defineType } from "sanity";

import { validateCanonicalPath } from "../../lib/validation";

export const seo = defineType({
  name: "seo",
  title: "Search engine settings",
  type: "object",
  options: { collapsible: true, collapsed: false },
  fields: [
    defineField({
      name: "metaTitle",
      title: "Title in Google",
      type: "string",
      description: "The blue link in search results. Leave empty to use the page title.",
      validation: (rule) =>
        rule.max(70).warning("Google usually cuts titles after about 60–70 characters."),
    }),
    defineField({
      name: "metaDescription",
      title: "Description in Google",
      type: "text",
      rows: 3,
      description:
        "The short text under the link. One or two sentences that make people want to click.",
      validation: (rule) =>
        rule.max(160).warning("Google usually cuts descriptions after about 160 characters."),
    }),
    defineField({
      name: "canonicalPath",
      title: "Preferred page address (advanced)",
      type: "string",
      description:
        "Almost always empty. Only fill this in if your developer or SEO adviser asks, e.g. /about/.",
      validation: (rule) =>
        rule.custom((value) => validateCanonicalPath(typeof value === "string" ? value : null)),
    }),
    defineField({
      name: "ogTitle",
      title: "Title on social media",
      type: "string",
      description: "Optional. Leave empty to use the Google title.",
      validation: (rule) => rule.max(70),
    }),
    defineField({
      name: "ogDescription",
      title: "Description on social media",
      type: "text",
      rows: 3,
      description: "Optional. Leave empty to use the Google description.",
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: "socialImage",
      title: "Image for social media",
      type: "image",
      options: { hotspot: true, accept: "image/*" },
      description:
        "Optional. Shown when this page is shared on WhatsApp, Facebook or LinkedIn. Landscape, at least 1200 × 630. Leave empty to use the page’s main image.",
    }),
    defineField({
      name: "ogImage",
      title: "Older hosted social image",
      type: "r2Media",
      readOnly: true,
      hidden: ({ value }) => !(value as { publicUrl?: string } | undefined)?.publicUrl,
      description: "Kept so sharing still works. Upload an image above to replace it.",
    }),
    defineField({
      name: "noIndex",
      title: "Hide this page from Google",
      type: "boolean",
      initialValue: false,
      description: "Leave off for normal pages. The page still works for anyone who has the link.",
    }),
  ],
});
