import { defineArrayMember, defineField, defineType } from "sanity";

import { accentWithin } from "../../lib/accent-validation";
import { validateDescriptiveMediaRef } from "../../lib/media-field-validation";

/**
 * Catalogue landing page singleton for /equipment/.
 * Enquiry-led: no prices, stock or availability claims belong in this copy.
 */
export const equipmentCataloguePage = defineType({
  name: "equipmentCataloguePage",
  title: "Equipment page text",
  type: "document",
  groups: [
    { name: "content", title: "Top of the page", default: true },
    { name: "highlights", title: "Highlights" },
    { name: "catalogue", title: "Catalogue" },
    { name: "closing", title: "Closing banner" },
    { name: "seo", title: "Search engine settings" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Name in this CMS",
      type: "string",
      description: "Only you see this. It does not appear on the website.",
      initialValue: "Equipment & Supplies",
      group: "content",
    }),
    defineField({
      name: "eyebrow",
      title: "Small heading above the title",
      type: "string",
      group: "content",
      description: "Short label above the heading.",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "heading",
      title: "Heading",
      type: "string",
      group: "content",
      description: "The largest heading on the page.",
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: "headingAccent",
      title: "Highlighted words in the heading",
      type: "string",
      group: "content",
      description:
        "Optional. Words copied exactly from the heading to show in the italic brand gradient.",
      validation: (rule) => rule.max(60).custom(accentWithin("heading", "heading")),
    }),
    defineField({
      name: "introduction",
      title: "Introduction",
      type: "text",
      rows: 4,
      group: "content",
      validation: (rule) => rule.max(400),
      description: "A short introduction under the heading.",
    }),
    defineField({
      name: "heroMedia",
      title: "Main image",
      type: "mediaRef",
      group: "content",
      description:
        "Shown beside the heading. Set the hotspot on the equipment and add descriptive alt text.",
      validation: (rule) => rule.custom((value) => validateDescriptiveMediaRef(value)),
    }),
    defineField({
      name: "cta",
      title: "Primary enquiry button",
      type: "cta",
      group: "content",
      description: "Defaults to “Enquire about equipment” linking to /contact/.",
    }),
    defineField({
      name: "secondaryCta",
      title: "Secondary button",
      type: "cta",
      group: "content",
      description: "Optional text link, e.g. “Browse the catalogue” to #catalogue.",
    }),
    defineField({
      name: "highlightsHeading",
      title: "Highlights heading (screen readers)",
      type: "string",
      group: "highlights",
      description: "Read aloud by screen readers; not shown visually.",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "highlights",
      title: "Highlights",
      type: "array",
      group: "highlights",
      description:
        "Optional reassurance strip under the hero (up to four). Only state what Mirori has approved; hidden when empty.",
      of: [defineArrayMember({ type: "featureItem" })],
      validation: (rule) => rule.max(4),
    }),
    defineField({
      name: "catalogueEyebrow",
      title: "Small heading above the catalogue",
      type: "string",
      group: "catalogue",
      validation: (rule) => rule.max(60),
    }),
    defineField({
      name: "catalogueHeading",
      title: "Catalogue heading",
      type: "string",
      group: "catalogue",
      description: "Defaults to “Browse the catalogue”.",
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: "catalogueDescription",
      title: "Catalogue introduction",
      type: "text",
      rows: 2,
      group: "catalogue",
      validation: (rule) => rule.max(300),
    }),
    defineField({
      name: "searchPlaceholder",
      title: "Search placeholder",
      type: "string",
      group: "catalogue",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "emptyStateMessage",
      title: "No results message",
      type: "string",
      group: "catalogue",
      description: "Shown when a search or filter has no matches.",
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: "closingHeading",
      title: "Closing heading",
      type: "string",
      group: "closing",
      description: "Leave empty to hide the closing banner.",
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: "closingDescription",
      title: "Closing description",
      type: "text",
      rows: 3,
      group: "closing",
      validation: (rule) => rule.max(300),
    }),
    defineField({
      name: "closingCta",
      title: "Closing button",
      type: "cta",
      group: "closing",
      description: "Defaults to the primary enquiry button.",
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
      return { title: title || "Equipment Catalogue Page", media };
    },
  },
});
