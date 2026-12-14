import { defineArrayMember, defineField, defineType } from "sanity";

import { isValidHref } from "../../lib/validation";

export const navItem = defineType({
  name: "navItem",
  title: "Navigation item",
  type: "object",
  fields: [
    defineField({
      name: "label",
      title: "Label",
      type: "string",
      validation: (rule) => rule.required().max(40),
    }),
    defineField({
      name: "href",
      title: "URL or path",
      type: "string",
      validation: (rule) =>
        rule.required().custom((value) => {
          if (!isValidHref(typeof value === "string" ? value : null)) {
            return "Enter a valid path or URL.";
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
      title: "Open in new tab",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "children",
      title: "Nested items",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "navChild",
          fields: [
            defineField({
              name: "label",
              title: "Label",
              type: "string",
              validation: (rule) => rule.required().max(40),
            }),
            defineField({
              name: "href",
              title: "URL or path",
              type: "string",
              validation: (rule) =>
                rule.required().custom((value) => {
                  if (!isValidHref(typeof value === "string" ? value : null)) {
                    return "Enter a valid path or URL.";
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
