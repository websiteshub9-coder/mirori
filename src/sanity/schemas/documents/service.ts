import { defineArrayMember, defineField, defineType } from "sanity";

import {
  validateDescriptiveMediaRef,
  validateOptionalDecorativeMediaRef,
} from "../../lib/media-field-validation";

/**
 * Service catalogue document.
 * Starting prices are CMS-editable — never invent or hardcode prices in the frontend.
 */
export const service = defineType({
  name: "service",
  title: "Service",
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "pricing", title: "Pricing" },
    { name: "media", title: "Media" },
    { name: "details", title: "Details" },
    { name: "relations", title: "Related" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Service name",
      type: "string",
      group: "content",
      validation: (rule) => rule.required().max(100),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      group: "content",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "eyebrow",
      title: "Hero eyebrow",
      type: "string",
      group: "content",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "homepageTitle",
      title: "Homepage panel title",
      type: "string",
      group: "content",
      description: "Optional short title for homepage service panels (e.g. 360° Photo Booth).",
      validation: (rule) => rule.max(60),
    }),
    defineField({
      name: "shortDescription",
      title: "Short description",
      type: "text",
      rows: 3,
      group: "content",
      description: "Used on cards and homepage panels. Keep it simple and customer-friendly.",
      validation: (rule) => rule.max(240),
    }),
    defineField({
      name: "summary",
      title: "Summary (legacy alias)",
      type: "text",
      rows: 3,
      group: "content",
      hidden: true,
      description: "Kept for Phase 1 field compatibility. Prefer shortDescription.",
    }),
    defineField({
      name: "description",
      title: "Full description",
      type: "richText",
      group: "content",
    }),
    defineField({
      name: "pricing",
      title: "Starting price",
      type: "pricingInfo",
      group: "pricing",
      description: "Leave empty until Mirori approves pricing. Do not invent prices.",
    }),
    defineField({
      name: "startingPriceLabel",
      title: "Starting price label (legacy)",
      type: "string",
      group: "pricing",
      hidden: true,
      description: "Prefer pricing.priceLabel. Kept for Phase 1 query compatibility.",
    }),
    defineField({
      name: "heroMedia",
      title: "Hero media",
      type: "mediaRef",
      group: "media",
      description:
        "Primary service image used on the service page and cards. Add descriptive alt text when an image is uploaded.",
      validation: (rule) => rule.custom((value) => validateDescriptiveMediaRef(value)),
    }),
    defineField({
      name: "homepagePanelImage",
      title: "Homepage service panel image",
      type: "mediaRef",
      group: "media",
      description:
        "Image shown behind this service's panel on the homepage. Falls back to Hero media when empty. A portrait or square photo (at least 1200px wide) works best. Use the image hotspot to keep faces visible when the panel crops on phones. Add descriptive alt text.",
      validation: (rule) => rule.custom((value) => validateDescriptiveMediaRef(value)),
    }),
    defineField({
      name: "panelVideo",
      title: "Homepage panel video",
      type: "object",
      group: "media",
      description:
        "Optional muted homepage panel loop. Stored as a Sanity file asset for now (5–10s, compressed MP4/WebM). Leave empty to keep the hero image. Cloudflare R2 delivery can be wired later without changing this content model.",
      fields: [
        defineField({
          name: "file",
          title: "Video file",
          type: "file",
          options: { accept: "video/mp4,video/webm" },
          description:
            "Sanity-native upload. Prefer MP4 or WebM, 5–10 seconds, under ~8MB, no audio needed — the site always plays muted.",
        }),
        defineField({
          name: "r2",
          title: "R2 video (future)",
          type: "r2Media",
          hidden: true,
          description:
            "Reserved for a future Cloudflare R2 media pipeline. Not used in the current Sanity-file workflow.",
        }),
        defineField({
          name: "poster",
          title: "Poster image (optional)",
          type: "mediaRef",
          description:
            "Shown while the video loads and when visitors prefer reduced motion. Defaults to hero media when empty. Empty alt is allowed when unused.",
          validation: (rule) =>
            rule.custom((value) => validateOptionalDecorativeMediaRef(value)),
        }),
      ],
    }),
    defineField({
      name: "gallery",
      title: "Gallery media",
      type: "array",
      group: "media",
      of: [
        defineArrayMember({
          type: "mediaRef",
          validation: (rule) => rule.custom((value) => validateDescriptiveMediaRef(value)),
        }),
        defineArrayMember({ type: "reference", to: [{ type: "galleryItem" }] }),
      ],
    }),
    defineField({
      name: "features",
      title: "Features & inclusions",
      type: "array",
      group: "details",
      of: [defineArrayMember({ type: "featureItem" })],
    }),
    defineField({
      name: "benefits",
      title: "Benefits",
      type: "array",
      group: "details",
      of: [defineArrayMember({ type: "featureItem" })],
    }),
    defineField({
      name: "howItWorks",
      title: "How it works",
      type: "array",
      group: "details",
      of: [defineArrayMember({ type: "stepItem" })],
    }),
    defineField({
      name: "eventTypes",
      title: "Event types",
      type: "array",
      group: "details",
      of: [defineArrayMember({ type: "featureItem" })],
    }),
    defineField({
      name: "faqs",
      title: "Related FAQs",
      type: "array",
      group: "relations",
      of: [defineArrayMember({ type: "reference", to: [{ type: "faq" }] })],
      description: "Weak references — missing FAQ docs are skipped by the frontend.",
    }),
    defineField({
      name: "testimonials",
      title: "Related testimonials",
      type: "array",
      group: "relations",
      of: [defineArrayMember({ type: "reference", to: [{ type: "testimonial" }] })],
    }),
    defineField({
      name: "relatedEquipment",
      title: "Related equipment",
      type: "array",
      group: "relations",
      of: [defineArrayMember({ type: "reference", to: [{ type: "equipmentItem" }] })],
    }),
    defineField({
      name: "cta",
      title: "Primary CTA",
      type: "cta",
      group: "content",
    }),
    defineField({
      name: "secondaryCta",
      title: "Secondary CTA",
      type: "cta",
      group: "content",
    }),
    defineField({
      name: "enquiryHeading",
      title: "Final enquiry heading",
      type: "string",
      group: "content",
      validation: (rule) => rule.max(120),
      description: "Optional override for the closing enquiry banner.",
    }),
    defineField({
      name: "enquiryDescription",
      title: "Final enquiry description",
      type: "text",
      rows: 3,
      group: "content",
      validation: (rule) => rule.max(300),
    }),
    defineField({
      name: "sortOrder",
      title: "Sort order",
      type: "number",
      group: "content",
      initialValue: 0,
      validation: (rule) => rule.integer(),
    }),
    defineField({
      name: "featured",
      title: "Featured",
      type: "boolean",
      group: "content",
      initialValue: false,
    }),
    defineField({
      name: "seo",
      title: "SEO",
      type: "seo",
      group: "seo",
    }),
  ],
  orderings: [
    {
      title: "Sort order",
      name: "sortOrderAsc",
      by: [
        { field: "sortOrder", direction: "asc" },
        { field: "title", direction: "asc" },
      ],
    },
    {
      title: "Title",
      name: "titleAsc",
      by: [{ field: "title", direction: "asc" }],
    },
  ],
  preview: {
    select: { title: "title", subtitle: "shortDescription", price: "pricing.priceLabel" },
    prepare({ title, subtitle, price }) {
      return {
        title: title || "Service",
        subtitle: [price, subtitle].filter(Boolean).join(" · "),
      };
    },
  },
});
