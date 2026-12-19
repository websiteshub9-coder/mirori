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
  fieldsets: [
    {
      name: "hero",
      title: "Hero",
      description: "Top of the service page: eyebrow, heading, description and buttons.",
      options: { collapsible: true, collapsed: false },
    },
    {
      name: "intro",
      title: "Introduction",
      description: "The two-column section after the benefits strip.",
      options: { collapsible: true, collapsed: true },
    },
    {
      name: "closing",
      title: "Closing enquiry banner",
      options: { collapsible: true, collapsed: true },
    },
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
      name: "pageLayout",
      title: "Page layout",
      type: "string",
      group: "content",
      initialValue: "standard",
      options: {
        layout: "radio",
        list: [
          { title: "Standard service page", value: "standard" },
          { title: "Experience page (editorial hero, benefits strip, steps, gallery)", value: "experience" },
        ],
      },
      description:
        "Experience pages use the hero, introduction, benefits, steps, gallery and closing banner fields below. Empty means Standard.",
    }),
    defineField({
      name: "eyebrow",
      title: "Hero eyebrow",
      type: "string",
      group: "content",
      fieldset: "hero",
      description: "Small label above the heading, e.g. THE MIRORI EXPERIENCE.",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "heroHeading",
      title: "Hero heading",
      type: "string",
      group: "content",
      fieldset: "hero",
      description: "Main page heading (H1). Falls back to the service name when empty.",
      validation: (rule) => rule.max(90),
    }),
    defineField({
      name: "heroDescription",
      title: "Hero description",
      type: "text",
      rows: 3,
      group: "content",
      fieldset: "hero",
      description:
        "One or two sentences under the heading. Falls back to the short description, which stays reserved for cards and homepage panels.",
      validation: (rule) => rule.max(280),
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
      name: "introHeading",
      title: "Introduction heading",
      type: "string",
      group: "content",
      fieldset: "intro",
      description: "e.g. Make every moment unforgettable.",
      validation: (rule) => rule.max(90),
    }),
    defineField({
      name: "introHeadingAccent",
      title: "Introduction heading accent",
      type: "string",
      group: "content",
      fieldset: "intro",
      description:
        "Optional words from the heading to show in the brand gradient italic (e.g. unforgettable). Must appear in the heading.",
      validation: (rule) =>
        rule.max(40).custom((value, context) => {
          if (!value) return true;
          const heading = (context.document as { introHeading?: string } | undefined)?.introHeading;
          if (!heading || !heading.includes(value)) {
            return "The accent must be copied exactly from the introduction heading.";
          }
          return true;
        }),
    }),
    defineField({
      name: "introSubheading",
      title: "Introduction subheading",
      type: "string",
      group: "content",
      fieldset: "intro",
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: "description",
      title: "Full description",
      type: "richText",
      group: "content",
      fieldset: "intro",
      description: "Introduction body copy. Highlights come from Features & inclusions (Details tab).",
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
      name: "heroMobileMedia",
      title: "Hero image (mobile, optional)",
      type: "mediaRef",
      group: "media",
      description:
        "Optional alternative crop for phones on experience pages. Falls back to Hero media. Add descriptive alt text.",
      validation: (rule) => rule.custom((value) => validateDescriptiveMediaRef(value)),
    }),
    defineField({
      name: "introMedia",
      title: "Introduction image",
      type: "mediaRef",
      group: "media",
      description:
        "Image beside the introduction on experience pages (landscape works best). Falls back to the homepage panel image, then Hero media.",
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
      name: "galleryHeading",
      title: "Gallery preview heading",
      type: "string",
      group: "media",
      description: "Experience pages only. Defaults to “See it in motion”.",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "galleryCta",
      title: "Gallery button",
      type: "cta",
      group: "media",
      description: "Experience pages only. Defaults to “View Gallery” linking to /gallery/.",
    }),
    defineField({
      name: "gallery",
      title: "Gallery media",
      type: "array",
      group: "media",
      description:
        "Drag to reorder. Prefer references to approved Gallery items. Experience pages show up to 6 and top up with approved gallery items whose related service is this one.",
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
      description:
        "On experience pages these are the introduction highlights (three works best). Drag to reorder.",
      of: [defineArrayMember({ type: "featureItem" })],
    }),
    defineField({
      name: "benefitsHeading",
      title: "Benefits heading",
      type: "string",
      group: "details",
      description:
        "Experience pages: read by screen readers for the benefits strip (not shown visually). Defaults to “Why guests love it”.",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "benefits",
      title: "Benefits",
      type: "array",
      group: "details",
      description:
        "Experience pages show these as the strip under the hero (four works best). Icon keys: motion, share, team, location, camera, sparkle. Drag to reorder.",
      of: [defineArrayMember({ type: "featureItem" })],
      validation: (rule) => rule.max(8),
    }),
    defineField({
      name: "howItWorksHeading",
      title: "How it works heading",
      type: "string",
      group: "details",
      description: "Defaults to “How it works”.",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "howItWorks",
      title: "How it works",
      type: "array",
      group: "details",
      description: "Steps display in this order. Drag to reorder.",
      of: [defineArrayMember({ type: "stepItem" })],
      validation: (rule) => rule.max(6),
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
      fieldset: "hero",
      description:
        "Hero button. Link to /contact/?service=<slug> to preselect this service. Defaults to an enquiry link for this service.",
    }),
    defineField({
      name: "secondaryCta",
      title: "Secondary CTA",
      type: "cta",
      group: "content",
      fieldset: "hero",
      description:
        "Optional second hero button. On experience pages use #experience to scroll to the introduction.",
    }),
    defineField({
      name: "enquiryHeading",
      title: "Final enquiry heading",
      type: "string",
      group: "content",
      fieldset: "closing",
      validation: (rule) => rule.max(120),
      description: "Optional override for the closing enquiry banner.",
    }),
    defineField({
      name: "enquiryDescription",
      title: "Final enquiry description",
      type: "text",
      rows: 3,
      group: "content",
      fieldset: "closing",
      validation: (rule) => rule.max(300),
    }),
    defineField({
      name: "enquiryCta",
      title: "Final enquiry button",
      type: "cta",
      group: "content",
      fieldset: "closing",
      description:
        "Experience pages. Defaults to “Get a quote” linking to the contact page with this service preselected.",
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
