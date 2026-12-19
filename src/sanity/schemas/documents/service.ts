import { defineArrayMember, defineField, defineType } from "sanity";

import {
  validateDescriptiveMediaRef,
  validateOptionalDecorativeMediaRef,
} from "../../lib/media-field-validation";

/** Accent phrases must be copied exactly from the heading they highlight. */
function accentWithin(headingField: "heroHeading" | "introHeading", label: string) {
  return (value: string | undefined, context: { document?: unknown }) => {
    if (!value) return true;
    const heading = (context.document as Record<string, string | undefined> | undefined)?.[headingField];
    if (!heading || !heading.includes(value)) {
      return `The accent must be copied exactly from the ${label}.`;
    }
    return true;
  };
}

/**
 * Service catalogue document.
 * Starting prices are CMS-editable — never invent or hardcode prices in the frontend.
 */
export const service = defineType({
  name: "service",
  title: "Service",
  type: "document",
  groups: [
    { name: "content", title: "Overview", default: true },
    { name: "hero", title: "Hero" },
    { name: "intro", title: "Introduction" },
    { name: "details", title: "Benefits & steps" },
    { name: "equipment", title: "Equipment showcase" },
    { name: "media", title: "Gallery" },
    { name: "closing", title: "Closing banner" },
    { name: "homepage", title: "Homepage panel" },
    { name: "pricing", title: "Pricing" },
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
        "Experience pages use the Hero, Introduction, Benefits & steps, Gallery, Equipment showcase and Closing banner tabs. Empty means Standard.",
    }),
    defineField({
      name: "breadcrumbLabel",
      title: "Short page name",
      type: "string",
      group: "content",
      description:
        "Shown as the last breadcrumb and used in search-result breadcrumbs, e.g. AI Photo Booth Hire. Falls back to the hero heading, then the service name.",
      validation: (rule) => rule.max(60),
    }),
    defineField({
      name: "shortDescription",
      title: "Short description",
      type: "text",
      rows: 3,
      group: "content",
      description: "Used on cards, homepage panels and search structured data. Keep it simple and customer-friendly.",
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
      name: "eyebrow",
      title: "Eyebrow",
      type: "string",
      group: "hero",
      description: "Small capitalised label above the heading, e.g. THE MIRORI EXPERIENCE.",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "heroHeading",
      title: "Heading",
      type: "string",
      group: "hero",
      description: "Main page heading (the page’s only H1). Falls back to the service name when empty.",
      validation: (rule) => rule.max(90),
    }),
    defineField({
      name: "heroHeadingAccent",
      title: "Heading accent",
      type: "string",
      group: "hero",
      description:
        "Optional words from the heading to show in the brand gradient italic (e.g. Magic). Must appear exactly in the heading.",
      validation: (rule) => rule.max(40).custom(accentWithin("heroHeading", "hero heading")),
    }),
    defineField({
      name: "heroDescription",
      title: "Description",
      type: "text",
      rows: 3,
      group: "hero",
      description:
        "One or two sentences under the heading. Falls back to the short description, which stays reserved for cards and homepage panels.",
      validation: (rule) => rule.max(280),
    }),
    defineField({
      name: "cta",
      title: "Primary button",
      type: "cta",
      group: "hero",
      description:
        "Link to /contact/?service=<slug> to preselect this service on the enquiry form. Defaults to “Enquire Now” with this service preselected.",
    }),
    defineField({
      name: "secondaryCta",
      title: "Secondary button",
      type: "cta",
      group: "hero",
      description:
        "Optional text link beside the primary button. Use #experience to scroll to the introduction, or a page link such as /equipment/.",
    }),
    defineField({
      name: "heroMedia",
      title: "Hero image",
      type: "mediaRef",
      group: "hero",
      description:
        "Large image beside the heading; also used on cards and as the social sharing fallback. A portrait or square photo at least 1600px wide works best. Set the hotspot to keep faces in frame. Add descriptive alt text.",
      validation: (rule) => rule.custom((value) => validateDescriptiveMediaRef(value)),
    }),
    defineField({
      name: "heroMobileMedia",
      title: "Hero image (mobile crop, optional)",
      type: "mediaRef",
      group: "hero",
      description:
        "Optional alternative crop shown on phones (4:5 portrait). Falls back to the hero image. Add descriptive alt text.",
      validation: (rule) => rule.custom((value) => validateDescriptiveMediaRef(value)),
    }),
    defineField({
      name: "introHeading",
      title: "Heading",
      type: "string",
      group: "intro",
      description: "Centred heading above the introduction, e.g. Make every moment unforgettable.",
      validation: (rule) => rule.max(90),
    }),
    defineField({
      name: "introHeadingAccent",
      title: "Heading accent",
      type: "string",
      group: "intro",
      description:
        "Optional words from the heading to show in the brand gradient italic (e.g. unforgettable). Must appear in the heading.",
      validation: (rule) => rule.max(40).custom(accentWithin("introHeading", "introduction heading")),
    }),
    defineField({
      name: "introSubheading",
      title: "Subheading",
      type: "string",
      group: "intro",
      description: "Short line above the body copy, beside the image.",
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: "description",
      title: "Body",
      type: "richText",
      group: "intro",
      description: "Introduction body copy. Each paragraph is shown separately.",
    }),
    defineField({
      name: "introMedia",
      title: "Image",
      type: "mediaRef",
      group: "intro",
      description:
        "Image beside the introduction (landscape 4:3 works best). Falls back to the homepage panel image, then the hero image. Add descriptive alt text.",
      validation: (rule) => rule.custom((value) => validateDescriptiveMediaRef(value)),
    }),
    defineField({
      name: "features",
      title: "Highlights",
      type: "array",
      group: "intro",
      description:
        "Listed under the introduction body (three works best). Also used as features on standard pages. Drag to reorder.",
      of: [defineArrayMember({ type: "featureItem" })],
      validation: (rule) => rule.max(6),
    }),
    defineField({
      name: "benefitsHeading",
      title: "Benefits heading (screen readers)",
      type: "string",
      group: "details",
      description:
        "Read aloud by screen readers for the benefits strip; not shown visually. Defaults to “Why guests love it”.",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "benefits",
      title: "Benefits",
      type: "array",
      group: "details",
      description:
        "The strip under the hero (four works best). Each benefit has a short title, an optional one-line description and an icon. Drag to reorder.",
      of: [defineArrayMember({ type: "featureItem" })],
      validation: (rule) => rule.max(8),
    }),
    defineField({
      name: "howItWorksHeading",
      title: "Steps heading",
      type: "string",
      group: "details",
      description: "Defaults to “How it works”.",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "howItWorks",
      title: "Steps",
      type: "array",
      group: "details",
      description: "Steps display in this order (three or four work best). Drag to reorder.",
      of: [defineArrayMember({ type: "stepItem" })],
      validation: (rule) => rule.max(6),
    }),
    defineField({
      name: "eventTypes",
      title: "Event types",
      type: "array",
      group: "details",
      description: "Standard service pages only.",
      of: [defineArrayMember({ type: "featureItem" })],
    }),
    defineField({
      name: "equipmentHeading",
      title: "Heading",
      type: "string",
      group: "equipment",
      description:
        "Experience pages show this section only when equipment items are selected below. Defaults to “Explore the equipment”.",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "equipmentDescription",
      title: "Description",
      type: "text",
      rows: 2,
      group: "equipment",
      validation: (rule) => rule.max(240),
    }),
    defineField({
      name: "relatedEquipment",
      title: "Equipment items",
      type: "array",
      group: "equipment",
      description:
        "Pick items from the equipment catalogue (images, categories and descriptions come from each item). Drag to reorder. Unavailable items are hidden automatically.",
      of: [defineArrayMember({ type: "reference", to: [{ type: "equipmentItem" }] })],
      validation: (rule) => rule.max(8),
    }),
    defineField({
      name: "equipmentCta",
      title: "Button",
      type: "cta",
      group: "equipment",
      description: "Defaults to “Browse all equipment” linking to /equipment/.",
    }),
    defineField({
      name: "galleryHeading",
      title: "Gallery heading",
      type: "string",
      group: "media",
      description: "Experience pages only. Defaults to “See it in motion”.",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "galleryDescription",
      title: "Gallery description",
      type: "text",
      rows: 2,
      group: "media",
      description: "Optional line under the gallery heading.",
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: "gallery",
      title: "Gallery media",
      type: "array",
      group: "media",
      description:
        "Drag to reorder. Prefer references to approved Gallery items — unapproved items are never shown. Experience pages show up to 6 and top up with approved gallery items whose related service is this one.",
      of: [
        defineArrayMember({ type: "reference", to: [{ type: "galleryItem" }] }),
        defineArrayMember({
          type: "mediaRef",
          validation: (rule) => rule.custom((value) => validateDescriptiveMediaRef(value)),
        }),
      ],
    }),
    defineField({
      name: "galleryCta",
      title: "Gallery button",
      type: "cta",
      group: "media",
      description: "Experience pages only. Defaults to “View Gallery” linking to /gallery/.",
    }),
    defineField({
      name: "enquiryHeading",
      title: "Heading",
      type: "string",
      group: "closing",
      validation: (rule) => rule.max(120),
      description: "Closing enquiry banner at the bottom of the page.",
    }),
    defineField({
      name: "enquiryDescription",
      title: "Description",
      type: "text",
      rows: 3,
      group: "closing",
      validation: (rule) => rule.max(300),
    }),
    defineField({
      name: "enquiryCta",
      title: "Button",
      type: "cta",
      group: "closing",
      description:
        "Defaults to “Get a quote” linking to the contact page with this service preselected.",
    }),
    defineField({
      name: "homepageTitle",
      title: "Homepage panel title",
      type: "string",
      group: "homepage",
      description: "Optional short title for homepage service panels (e.g. 360° Photo Booth).",
      validation: (rule) => rule.max(60),
    }),
    defineField({
      name: "homepagePanelImage",
      title: "Homepage service panel image",
      type: "mediaRef",
      group: "homepage",
      description:
        "Image shown behind this service's panel on the homepage. Falls back to the hero image when empty. A portrait or square photo (at least 1200px wide) works best. Use the image hotspot to keep faces visible when the panel crops on phones. Add descriptive alt text.",
      validation: (rule) => rule.custom((value) => validateDescriptiveMediaRef(value)),
    }),
    defineField({
      name: "panelVideo",
      title: "Homepage panel video",
      type: "object",
      group: "homepage",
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
      name: "sortOrder",
      title: "Sort order",
      type: "number",
      group: "homepage",
      initialValue: 0,
      description: "Lower numbers appear first in homepage panels and service lists.",
      validation: (rule) => rule.integer(),
    }),
    defineField({
      name: "featured",
      title: "Featured",
      type: "boolean",
      group: "homepage",
      initialValue: false,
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
      name: "relatedHeading",
      title: "Related experiences heading",
      type: "string",
      group: "relations",
      description: "Experience pages. Defaults to “Explore more experiences”.",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "relatedServices",
      title: "Related experiences",
      type: "array",
      group: "relations",
      description:
        "Experience pages show these as linked cards above the closing banner; the section is hidden when empty. Drag to reorder.",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "service" }],
          options: {
            filter: ({ document }) => ({
              filter: "_id != $id && _id != $draftId",
              params: {
                id: document._id.replace(/^drafts\./, ""),
                draftId: `drafts.${document._id.replace(/^drafts\./, "")}`,
              },
            }),
          },
        }),
      ],
      validation: (rule) => rule.unique().max(3),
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
      name: "seo",
      title: "SEO",
      type: "seo",
      group: "seo",
      description:
        "Search title and description for this page. “| Mirori” is added to the title automatically. Social sharing falls back to the hero image.",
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
    select: {
      title: "title",
      subtitle: "shortDescription",
      price: "pricing.priceLabel",
      layout: "pageLayout",
      media: "heroMedia.sanityImage",
    },
    prepare({ title, subtitle, price, layout, media }) {
      return {
        title: title || "Service",
        subtitle: [layout === "experience" ? "Experience page" : null, price, subtitle]
          .filter(Boolean)
          .join(" · "),
        media,
      };
    },
  },
});
