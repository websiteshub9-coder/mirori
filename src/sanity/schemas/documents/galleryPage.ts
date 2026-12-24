import { defineArrayMember, defineField, defineType } from "sanity";

import { accentWithin } from "../../lib/accent-validation";
import {
  validateDescriptiveMediaRef,
  validateOptionalDecorativeMediaRef,
} from "../../lib/media-field-validation";

/**
 * Gallery landing page singleton for /gallery/.
 * Every section is optional: empty sections are hidden on the website.
 */
export const galleryPage = defineType({
  name: "galleryPage",
  title: "Gallery page text",
  type: "document",
  groups: [
    { name: "hero", title: "Top of the page", default: true },
    { name: "intro", title: "Introduction" },
    { name: "featured", title: "Featured collection" },
    { name: "collection", title: "Main gallery" },
    { name: "closing", title: "Closing banner" },
    { name: "seo", title: "Search engine settings" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Name in this CMS",
      type: "string",
      initialValue: "Gallery",
      group: "hero",
      description: "Only used inside Studio.",
    }),
    defineField({
      name: "eyebrow",
      title: "Small heading above the title",
      type: "string",
      group: "hero",
      description: "Small uppercase line above the heading, e.g. “Our Work”.",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "heading",
      title: "Heading",
      type: "string",
      group: "hero",
      description: "The largest heading on the page, e.g. “Moments worth remembering.”",
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: "headingAccent",
      title: "Highlighted words in the heading",
      type: "string",
      group: "hero",
      description:
        "Optional. A word or short phrase copied exactly from the heading, shown in the turquoise-to-blue gradient italic.",
      validation: (rule) => rule.max(40).custom(accentWithin("heading", "hero heading")),
    }),
    defineField({
      name: "introduction",
      title: "Text under the heading",
      type: "text",
      rows: 4,
      group: "hero",
      description: "One or two sentences under the heading describing what the gallery shows.",
      validation: (rule) => rule.max(400),
    }),
    defineField({
      name: "cta",
      title: "Primary button",
      type: "cta",
      group: "hero",
      description: "Usually “Enquire About Your Event” linking to /contact/.",
    }),
    defineField({
      name: "secondaryCta",
      title: "Secondary link",
      type: "cta",
      group: "hero",
      description:
        "Optional text link beside the button, e.g. “Browse the collection” linking to #collection.",
    }),
    defineField({
      name: "heroMedia",
      title: "Main image",
      type: "mediaRef",
      group: "hero",
      description:
        "Large photograph on the right of the hero. Upload at least 1600px wide, set the hotspot on the subject, and add descriptive alt text.",
      validation: (rule) => rule.custom((value) => validateDescriptiveMediaRef(value)),
    }),
    defineField({
      name: "heroMobileMedia",
      title: "Main image for phones (optional)",
      type: "mediaRef",
      group: "hero",
      description:
        "Optional portrait version for phones. Leave empty to reuse the hero image with its hotspot.",
      validation: (rule) => rule.custom((value) => validateOptionalDecorativeMediaRef(value)),
    }),

    defineField({
      name: "introEyebrow",
      title: "Small heading above the title",
      type: "string",
      group: "intro",
      description: "Small uppercase line, e.g. “The Mirori Collection”.",
      validation: (rule) => rule.max(60),
    }),
    defineField({
      name: "introHeading",
      title: "Heading",
      type: "string",
      group: "intro",
      description: "Leave empty to hide the introduction.",
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: "introHeadingAccent",
      title: "Highlighted words in the heading",
      type: "string",
      group: "intro",
      description: "Optional phrase copied exactly from the heading, shown in the brand gradient.",
      validation: (rule) =>
        rule.max(40).custom(accentWithin("introHeading", "introduction heading")),
    }),
    defineField({
      name: "introDescription",
      title: "Description",
      type: "text",
      rows: 3,
      group: "intro",
      validation: (rule) => rule.max(320),
    }),

    defineField({
      name: "featuredEnabled",
      title: "Show featured collection",
      type: "boolean",
      group: "featured",
      initialValue: true,
      description: "Turn off to hide this section without losing the selection below.",
    }),
    defineField({
      name: "featuredEyebrow",
      title: "Small heading above the title",
      type: "string",
      description: "The short line in small capitals above the main heading.",
      group: "featured",
      validation: (rule) => rule.max(60),
    }),
    defineField({
      name: "featuredHeading",
      title: "Heading",
      type: "string",
      group: "featured",
      validation: (rule) => rule.max(100),
    }),
    defineField({
      name: "featuredDescription",
      title: "Description",
      type: "text",
      rows: 3,
      group: "featured",
      validation: (rule) => rule.max(240),
    }),
    defineField({
      name: "featuredItems",
      title: "Featured photographs",
      type: "array",
      group: "featured",
      description:
        "Pick up to 3 approved gallery items and drag to reorder. The first is shown large. These appear later in the main gallery so the same photos are not repeated straight away.",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "galleryItem" }],
          options: { filter: 'approvalStatus == "approved"', disableNew: true },
        }),
      ],
      validation: (rule) => rule.unique().max(3),
    }),
    defineField({
      name: "featuredCta",
      title: "Link",
      type: "cta",
      group: "featured",
      description: "Optional, e.g. “Explore the full collection” linking to #collection.",
    }),

    defineField({
      name: "collectionEyebrow",
      title: "Small heading above the title",
      type: "string",
      description: "The short line in small capitals above the main heading.",
      group: "collection",
      validation: (rule) => rule.max(60),
    }),
    defineField({
      name: "collectionHeading",
      title: "Heading",
      type: "string",
      group: "collection",
      description: "Defaults to “Browse the collection”.",
      validation: (rule) => rule.max(100),
    }),
    defineField({
      name: "collectionDescription",
      title: "Description",
      type: "text",
      rows: 3,
      group: "collection",
      validation: (rule) => rule.max(240),
    }),
    defineField({
      name: "searchPlaceholder",
      title: "Search box placeholder",
      type: "string",
      group: "collection",
      description: "Defaults to “Search weddings, booths, parties…”.",
      validation: (rule) => rule.max(60),
    }),
    defineField({
      name: "emptyStateMessage",
      title: "No results message",
      type: "string",
      group: "collection",
      description: "Shown when a search or filter matches nothing.",
      validation: (rule) => rule.max(160),
    }),
    defineField({
      name: "showResultCount",
      title: "Show result count",
      type: "boolean",
      group: "collection",
      initialValue: true,
    }),
    defineField({
      name: "showCategoryCounts",
      title: "Show photo counts on category filters",
      type: "boolean",
      group: "collection",
      initialValue: true,
      description:
        "Categories themselves are managed under Gallery categories (name, order, description and visibility).",
    }),

    defineField({
      name: "closingHeading",
      title: "Heading",
      type: "string",
      group: "closing",
      description: "Leave empty to hide the closing banner.",
      validation: (rule) => rule.max(100),
    }),
    defineField({
      name: "closingDescription",
      title: "Description",
      type: "text",
      rows: 3,
      group: "closing",
      validation: (rule) => rule.max(240),
    }),
    defineField({
      name: "closingCta",
      title: "Button",
      type: "cta",
      group: "closing",
      description: "Defaults to the hero’s primary button.",
    }),

    defineField({
      name: "seo",
      title: "Search engine settings",
      type: "seo",
      group: "seo",
    }),
  ],
  preview: {
    select: { title: "heading", media: "heroMedia.sanityImage" },
    prepare({ title, media }) {
      return { title: title || "Gallery Page", subtitle: "Gallery page", media };
    },
  },
});
