import { defineField, defineType } from "sanity";

import { pageOrWebAddress } from "../../lib/link-rules";

export const cta = defineType({
  name: "cta",
  title: "Button",
  type: "object",
  fields: [
    defineField({
      name: "label",
      title: "Button text",
      type: "string",
      validation: (rule) => [
        rule.required().warning("Add the button text. Until then visitors see the standard button, or none."),
        rule.max(60),
      ],
    }),
    defineField({
      name: "href",
      title: "Where the button goes",
      type: "string",
      description: "A page on this website (/contact/) or a full web address (https://…).",
      validation: (rule) => [
        rule.required().warning("Add a link. Until then visitors see the standard button, or none."),
        pageOrWebAddress(rule),
      ],
    }),
    defineField({
      name: "style",
      title: "Button style",
      type: "string",
      options: {
        list: [
          { title: "Main (filled)", value: "primary" },
          { title: "Second (outlined)", value: "secondary" },
          { title: "Simple link", value: "text" },
        ],
        layout: "radio",
      },
      initialValue: "primary",
    }),
    defineField({
      name: "openInNewTab",
      title: "Open in a new browser tab",
      type: "boolean",
      initialValue: false,
    }),
  ],
  preview: {
    select: { title: "label", subtitle: "href" },
  },
});
