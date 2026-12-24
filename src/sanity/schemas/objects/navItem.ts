import { defineArrayMember, defineField, defineType } from "sanity";

import { isValidHref } from "../../lib/validation";

export const navItem = defineType({
  name: "navItem",
  title: "Menu item",
  type: "object",
  fields: [
    defineField({
      name: "label",
      title: "Menu text",
      type: "string",
      validation: (rule) => [
        rule.required().error("Add the text visitors will see."),
        rule.max(40),
      ],
    }),
    defineField({
      name: "href",
      title: "Link",
      type: "string",
      validation: (rule) =>
        rule.required().custom((value) => {
          if (!isValidHref(typeof value === "string" ? value : null)) {
            return "Start with a slash for this website (/about/) or https:// for another one.";
          }
          return true;
        }),
    }),
    defineField({
      name: "visible",
      title: "Visible",
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "openInNewTab",
      title: "Open in a new browser tab",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "children",
      title: "Drop-down links",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "navChild",
          fields: [
            defineField({
              name: "label",
              title: "Menu text",
              type: "string",
              validation: (rule) => rule.required().max(40),
            }),
            defineField({
              name: "href",
              title: "Link",
              type: "string",
              validation: (rule) =>
                rule.required().custom((value) => {
                  if (!isValidHref(typeof value === "string" ? value : null)) {
                    return "Start with a slash for this website (/about/) or https:// for another one.";
                  }
                  return true;
                }),
            }),
            defineField({
              name: "visible",
              title: "Visible",
              type: "boolean",
              initialValue: true,
            }),
          ],
          preview: {
            select: { title: "label", subtitle: "href" },
          },
        }),
      ],
    }),
  ],
  preview: {
    select: { title: "label", subtitle: "href", visible: "visible" },
    prepare({ title, subtitle, visible }) {
      return {
        title: title || "Nav item",
        subtitle: visible === false ? `(Hidden) ${subtitle || ""}` : subtitle,
      };
    },
  },
});
