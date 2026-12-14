import { defineField, defineType } from "sanity";

import { sectionBaseFields } from "./sectionFields";

export const ctaBannerSection = defineType({
  name: "ctaBannerSection",
  title: "Enquiry CTA banner",
  type: "object",
  fields: [
    ...sectionBaseFields,
    defineField({
      name: "supportingText",
      title: "Supporting text",
      type: "text",
      rows: 3,
      validation: (rule) => rule.max(300),
    }),
    defineField({
      name: "media",
      title: "Background / supporting media",
      type: "mediaRef",
    }),
  ],
  preview: {
    select: { title: "heading", visible: "visible" },
    prepare({ title, visible }) {
      return {
        title: title || "Enquiry CTA",
        subtitle: visible === false ? "CTA · Hidden" : "Enquiry CTA banner",
      };
    },
  },
});
