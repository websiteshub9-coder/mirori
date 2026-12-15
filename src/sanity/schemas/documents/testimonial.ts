import { defineField, defineType } from "sanity";

import { validateDescriptiveMediaRef } from "../../lib/media-field-validation";

/**
 * Customer testimonials / reviews.
 * Do not fabricate names, quotes, or ratings. Only publish verified content.
 */
export const testimonial = defineType({
  name: "testimonial",
  title: "Testimonial",
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "media", title: "Portrait" },
    { name: "link", title: "External link" },
    { name: "meta", title: "Details" },
    { name: "moderation", title: "Moderation" },
  ],
  fields: [
    defineField({
      name: "authorName",
      title: "Client name",
      type: "string",
      group: "content",
      validation: (rule) => rule.required().max(80),
    }),
    defineField({
      name: "designation",
      title: "Designation / job title",
      type: "string",
      group: "content",
      description: "e.g. Wedding Client, Event Coordinator, CEO.",
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: "company",
      title: "Company / organisation",
      type: "string",
      group: "content",
      description: "Optional organisation name shown with the designation.",
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: "quote",
      title: "Testimonial text",
      type: "text",
      rows: 5,
      group: "content",
      validation: (rule) => rule.required().max(1000),
    }),
    defineField({
      name: "rating",
      title: "Star rating",
      type: "number",
      group: "content",
      description: "Only publish verified ratings (1–5). Leave empty if unknown.",
      validation: (rule) => rule.min(1).max(5).integer(),
    }),
    defineField({
      name: "customerImage",
      title: "Client portrait",
      type: "mediaRef",
      group: "media",
      description:
        "Optional client portrait for the homepage carousel. Leave empty if unused. When uploaded, add descriptive alt text (do not invent names beyond the verified client). Only upload when photo use is approved.",
      validation: (rule) => rule.custom((value) => validateDescriptiveMediaRef(value)),
    }),
    defineField({
      name: "externalUrl",
      title: "External testimonial / case-study URL",
      type: "url",
      group: "link",
      description:
        "Optional public link (LinkedIn recommendation, case study, client site, review). Leave empty to hide the card CTA.",
      validation: (rule) =>
        rule.uri({
          scheme: ["http", "https"],
          allowRelative: false,
        }),
    }),
    defineField({
      name: "ctaLabel",
      title: "CTA label",
      type: "string",
      group: "link",
      description: 'Shown only when an external URL is set. Default: "Read Case Study".',
      validation: (rule) => rule.max(60),
    }),
    defineField({
      name: "eventType",
      title: "Event type",
      type: "string",
      group: "meta",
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
      group: "meta",
    }),
    defineField({
      name: "source",
      title: "Source / platform",
      type: "string",
      group: "meta",
      options: {
        list: [
          { title: "Google", value: "google" },
          { title: "Direct", value: "direct" },
          { title: "Instagram", value: "instagram" },
          { title: "Facebook", value: "facebook" },
          { title: "LinkedIn", value: "linkedin" },
          { title: "Other", value: "other" },
        ],
      },
    }),
    defineField({
      name: "relatedService",
      title: "Related service",
      type: "reference",
      group: "meta",
      to: [{ type: "service" }],
      weak: true,
    }),
    defineField({
      name: "featured",
      title: "Featured on homepage",
      type: "boolean",
      group: "moderation",
      initialValue: false,
      description: "Featured approved testimonials can appear in the homepage carousel.",
    }),
    defineField({
      name: "sortOrder",
      title: "Display order",
      type: "number",
      group: "moderation",
      initialValue: 0,
      validation: (rule) => rule.integer(),
      description: "Lower numbers appear first.",
    }),
    defineField({
      name: "approvalStatus",
      title: "Approval status",
      type: "string",
      group: "moderation",
      options: {
        list: [
          { title: "Pending", value: "pending" },
          { title: "Approved", value: "approved" },
          { title: "Rejected", value: "rejected" },
        ],
      },
      initialValue: "pending",
      description:
        "Public site only shows approved testimonials. Set to Pending or Rejected (or delete the document) to remove an entry from the website. Demo placeholders can be approved for layout preview — replace with genuine client quotes before launch.",
    }),
  ],
  orderings: [
    {
      title: "Display order",
      name: "sortOrderAsc",
      by: [
        { field: "sortOrder", direction: "asc" },
        { field: "authorName", direction: "asc" },
      ],
    },
  ],
  preview: {
    select: {
      title: "authorName",
      subtitle: "quote",
      rating: "rating",
      approvalStatus: "approvalStatus",
      designation: "designation",
      media: "customerImage",
    },
    prepare({ title, subtitle, rating, approvalStatus, designation }) {
      const ratingLabel = typeof rating === "number" ? `${rating}/5` : null;
      return {
        title: title || "Testimonial",
        subtitle: [approvalStatus, ratingLabel, designation, subtitle]
          .filter(Boolean)
          .join(" · "),
      };
    },
  },
});
