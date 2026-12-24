import { defineArrayMember, defineField, defineType } from "sanity";

import { sectionBaseFields } from "./sectionFields";

export const enquirySection = defineType({
  name: "enquirySection",
  title: "Enquiry / quote form",
  type: "object",
  fields: [
    ...sectionBaseFields,
    defineField({
      name: "eyebrow",
      title: "Small text above the heading",
      type: "string",
      placeholder: "Get a quote",
      validation: (rule) => rule.max(40),
    }),
    defineField({
      name: "trustItems",
      title: "Reassurance points",
      type: "array",
      of: [defineArrayMember({ type: "featureItem" })],
      description: "The numbered points beside the form. Leave empty for the standard two.",
      validation: (rule) => rule.max(4),
    }),
    defineField({
      name: "formEyebrow",
      title: "Form: small text above the title",
      type: "string",
      placeholder: "Quick enquiry",
      validation: (rule) => rule.max(40),
    }),
    defineField({
      name: "formIntro",
      title: "Form: title",
      type: "text",
      rows: 2,
      placeholder: "Tell us a little about your plans.",
      validation: (rule) => rule.max(240),
    }),
    defineField({
      name: "supportingText",
      title: "Form: text under the title",
      type: "text",
      rows: 2,
      validation: (rule) => rule.max(240),
    }),
  ],
  preview: {
    select: { title: "heading", visible: "visible" },
    prepare({ title, visible }) {
      return {
        title: title || "Enquiry section",
        subtitle: visible === false ? "Enquiry · Hidden" : "Homepage enquiry form",
      };
    },
  },
});
