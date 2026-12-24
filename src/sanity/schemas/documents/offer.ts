import { defineField, defineType } from "sanity";

import { validateDescriptiveMediaRef } from "../../lib/media-field-validation";

/** A promotion on the Offers page. It shows itself and disappears again by its dates. */
export const offer = defineType({
  name: "offer",
  title: "Offer",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      description: "Visitors see this, e.g. “10% off weekday bookings”.",
      validation: (rule) => [
        rule.required().error("Add a title before publishing."),
        rule.max(100),
      ],
    }),
    defineField({
      name: "slug",
      title: "Offer address",
      type: "slug",
      description: "Click “Generate”. It lets a link open the Offers page at this offer.",
      options: { source: "title", maxLength: 80 },
      validation: (rule) => rule.required().error("Click “Generate” to create the address."),
    }),
    defineField({
      name: "summary",
      title: "What the offer is",
      type: "text",
      rows: 3,
      validation: (rule) => [
        rule.required().warning("Visitors will only see the title. Describe the offer."),
        rule.max(400),
      ],
    }),
    defineField({
      name: "image",
      title: "Photo",
      type: "mediaRef",
      description: "Optional.",
      validation: (rule) => rule.custom((value) => validateDescriptiveMediaRef(value)),
    }),
    defineField({
      name: "service",
      title: "Service",
      type: "reference",
      description: "Optional. The button then opens the enquiry form with this service chosen.",
      to: [{ type: "service" }],
      weak: true,
    }),
    defineField({
      name: "startDate",
      title: "First day",
      type: "date",
      description: "Optional. The offer stays hidden until this day.",
    }),
    defineField({
      name: "endDate",
      title: "Last day",
      type: "date",
      description: "Optional. The offer disappears after this day.",
      validation: (rule) =>
        rule.custom((value, context) => {
          const start = (context.document as { startDate?: string } | undefined)?.startDate;
          return value && start && value < start ? "The last day is before the first day." : true;
        }).error(),
    }),
    defineField({
      name: "terms",
      title: "Terms",
      type: "text",
      rows: 4,
      description: "Who can use it, what is not included and any minimum booking.",
      validation: (rule) => [
        rule.required().warning("An offer should state its terms."),
        rule.max(1000),
      ],
    }),
  ],
  orderings: [
    { title: "Newest first", name: "newest", by: [{ field: "_createdAt", direction: "desc" }] },
  ],
  preview: {
    select: { title: "title", endDate: "endDate", media: "image.sanityImage" },
    prepare({ title, endDate, media }) {
      return { title: title || "Offer", subtitle: endDate ? `Until ${endDate}` : "No end date", media };
    },
  },
});
