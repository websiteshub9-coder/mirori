import { defineField, defineType } from "sanity";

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
    { name: "meta", title: "Details" },
    { name: "moderation", title: "Moderation" },
  ],
  fields: [
    defineField({
      name: "authorName",
      title: "Customer name",
      type: "string",
      group: "content",
      validation: (rule) => rule.required().max(80),
    }),
    defineField({
      name: "quote",
      title: "Review text",
      type: "text",
      rows: 5,
      group: "content",
      validation: (rule) => rule.required().max(1000),
    }),
    defineField({
      name: "rating",
      title: "Rating",
      type: "number",
      group: "content",
      description: "Only publish verified ratings. Leave empty if unknown.",
      validation: (rule) => rule.min(1).max(5).integer(),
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
      name: "customerImage",
      title: "Customer image",
      type: "mediaRef",
      group: "meta",
      description: "Only when the customer has approved use.",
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
      title: "Featured",
      type: "boolean",
      group: "moderation",
      initialValue: false,
    }),
    defineField({
      name: "sortOrder",
      title: "Display order",
      type: "number",
      group: "moderation",
      initialValue: 0,
      validation: (rule) => rule.integer(),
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
      description: "Public site should only show approved testimonials.",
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
    },
    prepare({ title, subtitle, rating, approvalStatus }) {
      const ratingLabel = typeof rating === "number" ? `${rating}/5` : null;
      return {
        title: title || "Testimonial",
        subtitle: [approvalStatus, ratingLabel, subtitle].filter(Boolean).join(" · "),
      };
    },
  },
});
