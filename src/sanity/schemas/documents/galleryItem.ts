import { defineField, defineType } from "sanity";

import { approvalLabel } from "../../lib/approval-label";
import { webAddress } from "../../lib/link-rules";
import {
  validateDescriptiveMediaRef,
  validateRequiredMediaRef,
} from "../../lib/media-field-validation";

/**
 * Editorial gallery portfolio item.
 * Images are primary; video is supported via mediaRef + optional poster.
 */
export const galleryItem = defineType({
  name: "galleryItem",
  title: "Photo",
  type: "document",
  groups: [
    { name: "photo", title: "Photo", default: true },
    { name: "details", title: "More details" },
    { name: "rights", title: "Photo rights" },
  ],
  fields: [
    defineField({
      name: "media",
      title: "Photograph",
      type: "mediaRef",
      description:
        "Step 1. Upload the photo (at least 1600 pixels wide looks best), then describe it in the alt text box below the photo.",
      group: "photo",
      validation: (rule) => [
        rule.custom((value) => validateRequiredMediaRef(value)).error(),
        rule.custom((value) => validateDescriptiveMediaRef(value)),
      ],
    }),
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      description:
        "Step 2. A short descriptive title, e.g. “Sparkler exit at a summer wedding”. Visitors see it when they open the photo.",
      group: "photo",
      validation: (rule) => [
        rule.required().error("Add a title before publishing."),
        rule.max(120),
      ],
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "reference",
      description:
        "Step 3. Choose where the photo appears in the gallery filters. Add new categories under Gallery → Categories.",
      group: "photo",
      to: [{ type: "galleryCategory" }],
      weak: true,
    }),
    defineField({
      name: "approvalStatus",
      title: "Approval status",
      type: "string",
      description:
        "Step 4. Choose “Approved”, then click Publish. Only approved photos appear on the website.",
      group: "photo",
      options: {
        list: [
          { title: "Not ready", value: "draft" },
          { title: "Waiting for approval", value: "pending" },
          { title: "Approved: show on the website", value: "approved" },
          { title: "Rejected: keep off the website", value: "rejected" },
        ],
        layout: "radio",
      },
      initialValue: "draft",
    }),
    defineField({
      name: "caption",
      title: "Caption",
      type: "string",
      group: "photo",
      validation: (rule) => rule.max(200),
      description: "Short line shown under the photo in the lightbox.",
    }),
    defineField({
      name: "slug",
      title: "Page address",
      type: "slug",
      description: "Not used by the website yet.",
      group: "details",
      hidden: ({ value }) => !value,
      options: { source: "title", maxLength: 96 },
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      rows: 3,
      group: "details",
      validation: (rule) => rule.max(400),
      description: "Optional longer description. Included in gallery search.",
    }),
    defineField({
      name: "posterImage",
      title: "Video poster / thumbnail",
      type: "mediaRef",
      description: "Only for older video items: the still image shown before the video plays.",
      group: "details",
      hidden: ({ document, value }) =>
        !value && (document?.media as { r2?: { mediaType?: string } })?.r2?.mediaType !== "video",
      validation: (rule) => rule.custom((value) => validateDescriptiveMediaRef(value)),
    }),
    defineField({
      name: "altText",
      title: "Alt text override",
      type: "string",
      description:
        "Older alt text for this photo. New photos use the alt text on the image itself.",
      group: "details",
      hidden: ({ value }) => !value,
      validation: (rule) => rule.max(160),
    }),
    defineField({
      name: "cardShape",
      title: "Shape in the gallery grid",
      type: "string",
      group: "details",
      options: {
        list: [
          { title: "Automatic (recommended)", value: "auto" },
          { title: "Portrait (4:5)", value: "portrait" },
          { title: "Tall (2:3)", value: "tall" },
          { title: "Square", value: "square" },
          { title: "Landscape (4:3)", value: "landscape" },
        ],
        layout: "radio",
      },
      initialValue: "auto",
      description:
        "How the photo is cropped in the gallery grid. Automatic varies the shapes for an editorial rhythm. The lightbox always shows the full, uncropped photo; set the image hotspot to keep the subject in frame.",
    }),
    defineField({
      name: "eventType",
      title: "Event type",
      type: "string",
      group: "details",
      options: {
        list: [
          { title: "Wedding", value: "wedding" },
          { title: "Corporate", value: "corporate" },
          { title: "Birthday", value: "birthday" },
          { title: "Party", value: "party" },
          { title: "Festival", value: "festival" },
          { title: "Other", value: "other" },
        ],
      },
    }),
    defineField({
      name: "eventDate",
      title: "Event date",
      type: "date",
      group: "details",
      description: "Optional. Only publish dates Mirori has approved for public display.",
    }),
    defineField({
      name: "locationLabel",
      title: "Location label",
      type: "string",
      group: "details",
      description: "Optional display label (city/region). Not a claim of a physical office.",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "location",
      title: "Location (legacy string)",
      type: "string",
      group: "details",
      hidden: true,
    }),
    defineField({
      name: "featured",
      title: "Feature this",
      type: "boolean",
      group: "details",
      initialValue: false,
      description:
        "Featured items are preferred by the homepage gallery. To feature photos on the Gallery page, pick them under Gallery Page → Featured collection.",
    }),
    defineField({
      name: "sortOrder",
      title: "Display order",
      type: "number",
      group: "details",
      initialValue: 0,
      validation: (rule) => rule.integer(),
      description: "Lower numbers appear first in the gallery.",
    }),
    defineField({
      name: "sourceUrl",
      title: "Where the photo came from (link)",
      type: "url",
      group: "rights",
      validation: (rule) => webAddress(rule),
    }),
    defineField({
      name: "licenceType",
      title: "Licence",
      type: "string",
      group: "rights",
      options: {
        list: [
          { title: "Owned", value: "owned" },
          { title: "Client supplied", value: "client-supplied" },
          { title: "Stock licensed", value: "stock-licensed" },
          { title: "Unknown", value: "unknown" },
          { title: "Other", value: "other" },
        ],
      },
    }),
    defineField({
      name: "attribution",
      title: "Attribution",
      type: "string",
      group: "rights",
      validation: (rule) => rule.max(160),
    }),
    defineField({
      name: "relatedService",
      title: "Related service",
      type: "reference",
      group: "details",
      to: [{ type: "service" }],
      weak: true,
      description: "Optional. The lightbox links to this experience page.",
    }),
    defineField({
      name: "seo",
      title: "Search engine settings",
      type: "seo",
      group: "details",
      hidden: ({ value }) => !value,
      description: "Optional. Reserved for future item pages; not required for the main gallery.",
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
      category: "category.title",
      approvalStatus: "approvalStatus",
      featured: "featured",
      mediaType: "media.r2.mediaType",
      media: "media.sanityImage",
    },
    prepare({ title, category, approvalStatus, featured, mediaType, media }) {
      const bits = [
        approvalLabel(approvalStatus),
        category,
        mediaType === "video" ? "video" : null,
        featured ? "featured" : null,
      ].filter(Boolean);
      return {
        title: title || "Photo without a title",
        subtitle: bits.join(" · "),
        media,
      };
    },
  },
});
