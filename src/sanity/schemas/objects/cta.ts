import { defineField, defineType } from "sanity";

import { isValidHref } from "../../lib/validation";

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
        rule.required().error("Add the text visitors will see."),
        rule.max(60),
      ],
    }),
    defineField({
      name: "href",
      title: "Where the button goes",
      type: "string",
      description: "A page on this website (/contact/) or a full web address (https://…).",
      validation: (rule) =>
        rule.required().custom((value) => {
          if (!isValidHref(typeof value === "string" ? value : null)) {
            return "Start with a slash for this website (/contact/) or https:// for another one.";
          }
          return true;
        }),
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
