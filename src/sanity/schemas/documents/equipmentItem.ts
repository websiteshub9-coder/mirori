import { defineArrayMember, defineField, defineType } from "sanity";

import { validateDescriptiveMediaRef } from "../../lib/media-field-validation";
import { validatePricing } from "../../lib/validation";
import { equipmentPriceText } from "../../../features/equipment/lib/catalogue-filters";

/**
 * Equipment & supplies catalogue item.
 * Informational / enquiry-led — not an ecommerce product.
 */
export const equipmentItem = defineType({
  name: "equipmentItem",
  title: "Equipment",
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "details", title: "Details" },
    { name: "pricing", title: "Pricing" },
    { name: "media", title: "Image" },
    { name: "relations", title: "Related content" },
    { name: "seo", title: "Search engine settings" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Name",
      type: "string",
      group: "content",
      validation: (rule) => [
        rule.required().error("Add a title before publishing."),
        rule.max(100),
      ],
    }),
    defineField({
      name: "slug",
      title: "Page address",
      type: "slug",
      description:
        "Click “Generate” to create it from the title. Avoid changing it on a live page: old links to it stop working.",
      group: "content",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required().error("Click “Generate” to create the page address."),
    }),
    defineField({
      name: "shortDescription",
      title: "Short description",
      type: "text",
      rows: 3,
      group: "content",
      description:
        "Shown on catalogue cards and under the detail page heading (two or three lines).",
      validation: (rule) => rule.max(240),
    }),
    defineField({
      name: "summary",
      title: "Summary (legacy)",
      type: "text",
      rows: 3,
      group: "content",
      hidden: true,
    }),
    defineField({
      name: "description",
      title: "Detailed description",
      type: "richText",
      group: "content",
      description:
        "Overview on the detail page. Paragraphs, headings, lists and links are supported.",
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "reference",
      group: "content",
      to: [{ type: "equipmentCategory" }],
      weak: true,
      description: "Choose a catalogue category managed under Equipment Categories.",
    }),
    defineField({
      name: "categoryKey",
      title: "Category key (legacy)",
      type: "string",
      group: "content",
      hidden: true,
      description: "Phase 2A string category — prefer the Category reference.",
    }),
    defineField({
      name: "subcategory",
      title: "Subcategory",
      type: "string",
      group: "content",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "pricing",
      title: "Pricing",
      type: "pricingInfo",
      group: "pricing",
      description:
        "Shown on the equipment cards and at the top of the item’s page. Google can read it too, so publish real prices only.",
      validation: (rule) =>
        rule.custom((value) => {
          if (!value || typeof value !== "object") return true;
          return validatePricing(
            value as {
              priceOnRequest?: boolean;
              price?: number;
              priceLabel?: string;
            },
          );
        }),
    }),
    defineField({
      name: "unit",
      title: "Unit label",
      type: "string",
      group: "pricing",
      description: "Optional. Small text after the price, e.g. per day, per set, per event.",
      validation: (rule) => rule.max(40),
    }),
    defineField({
      name: "availability",
      title: "Availability status",
      type: "string",
      group: "content",
      options: {
        list: [
          { title: "Available to enquire", value: "available" },
          { title: "Limited", value: "limited" },
          { title: "Unavailable", value: "unavailable" },
          { title: "Coming soon", value: "coming-soon" },
        ],
      },
      initialValue: "available",
      description: "Informational only — not stock/inventory for online checkout.",
    }),
    defineField({
      name: "featured",
      title: "Feature this",
      type: "boolean",
      group: "content",
      description: "Featured items show a badge and appear first when sorting by “Featured first”.",
      initialValue: false,
    }),
    defineField({
      name: "sortOrder",
      title: "Display order",
      type: "number",
      group: "content",
      description: "Lower numbers appear first within featured and non-featured items.",
      initialValue: 0,
      validation: (rule) => rule.integer(),
    }),
    defineField({
      name: "features",
      title: "Key features",
      type: "array",
      group: "details",
      description: "Drag to reorder. Only list features Mirori has confirmed.",
      of: [defineArrayMember({ type: "featureItem" })],
    }),
    defineField({
      name: "specifications",
      title: "Specifications",
      type: "array",
      group: "details",
      description: "Label and value pairs, e.g. Power: 240V. Drag to reorder.",
      of: [defineArrayMember({ type: "specificationItem" })],
    }),
    defineField({
      name: "includedAccessories",
      title: "Included accessories",
      type: "array",
      group: "details",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({
      name: "usageNotes",
      title: "Usage information",
      type: "text",
      rows: 3,
      group: "details",
      validation: (rule) => rule.max(400),
    }),
    defineField({
      name: "eventSuitability",
      title: "Event suitability",
      type: "array",
      group: "details",
      of: [defineArrayMember({ type: "featureItem" })],
    }),
    defineField({
      name: "enquiryCtaLabel",
      title: "Enquiry button text",
      type: "string",
      group: "content",
      initialValue: "Enquire about this item",
      validation: (rule) => rule.max(60),
    }),
    defineField({
      name: "mainImage",
      title: "Main image",
      type: "mediaRef",
      group: "media",
      description: "Primary catalogue photo. Add descriptive alt text when uploaded.",
      validation: (rule) => rule.custom((value) => validateDescriptiveMediaRef(value)),
    }),
    defineField({
      name: "media",
      title: "Media (legacy single)",
      type: "r2Media",
      group: "media",
      hidden: true,
    }),
    defineField({
      name: "additionalImages",
      title: "Additional images",
      type: "array",
      group: "media",
      description: "Optional extra photos for the detail page gallery. Drag to reorder.",
      of: [
        defineArrayMember({
          type: "mediaRef",
          validation: (rule) => rule.custom((value) => validateDescriptiveMediaRef(value)),
        }),
      ],
    }),
    defineField({
      name: "relatedEquipment",
      title: "Related equipment",
      type: "array",
      group: "relations",
      description: "Up to six other items shown at the bottom of the detail page.",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "equipmentItem" }],
          options: {
            filter: ({ document }) => ({
              filter: "_id != $id",
              params: { id: String(document._id ?? "").replace(/^drafts\./, "") },
            }),
            disableNew: true,
          },
        }),
      ],
      validation: (rule) => rule.unique().max(6),
    }),
    defineField({
      name: "relatedServices",
      title: "Related services",
      type: "array",
      group: "relations",
      of: [defineArrayMember({ type: "reference", to: [{ type: "service" }] })],
    }),
    defineField({
      name: "seo",
      title: "Search engine settings",
      type: "seo",
      group: "seo",
    }),
  ],
  orderings: [
    {
      title: "Display order",
      name: "sortOrderAsc",
      by: [
        { field: "sortOrder", direction: "asc" },
        { field: "title", direction: "asc" },
      ],
    },
  ],
  preview: {
    select: {
      title: "title",
      subtitle: "category.title",
      availability: "availability",
      pricing: "pricing",
      unit: "unit",
      media: "mainImage.sanityImage",
    },
    prepare({ title, subtitle, availability, pricing, unit, media }) {
      return {
        title: title || "Equipment",
        subtitle: [equipmentPriceText({ pricing, unit }), subtitle, availability].filter(Boolean).join(" · "),
        media,
      };
    },
  },
});
