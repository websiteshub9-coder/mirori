import { defineField, defineType } from "sanity";

import { isValidHref } from "../../lib/validation";

export const cta = defineType({
  name: "cta",
  title: "Call to action",
  type: "object",
  fields: [
    defineField({
      name: "label",
      title: "Label",
      type: "string",
      validation: (rule) => rule.required().max(60),
    }),
    defineField({
      name: "href",
      title: "URL or path",
      type: "string",
      description:
        "Internal path (/contact/), absolute URL (https://…), or a section on the same page (#collection).",
      validation: (rule) =>
        rule.required().custom((value) => {
          if (!isValidHref(typeof value === "string" ? value : null)) {
            return "Enter a valid path (/contact/), absolute URL or same-page section (#collection).";
          }
          return true;
        }),
    }),
    defineField({
      name: "style",
      title: "Style",
      type: "string",
      options: {
        list: [
          { title: "Primary", value: "primary" },
          { title: "Secondary", value: "secondary" },
          { title: "Text", value: "text" },
        ],
        layout: "radio",
      },
      initialValue: "primary",
    }),
    defineField({
      name: "openInNewTab",
      title: "Open in new tab",
      type: "boolean",
      initialValue: false,
    }),
  ],
  preview: {
    select: { title: "label", subtitle: "href" },
  },
});
