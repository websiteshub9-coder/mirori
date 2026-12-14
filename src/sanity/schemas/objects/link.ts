import { defineField, defineType } from "sanity";

import { isValidAbsoluteUrl, isValidInternalPath } from "../../lib/validation";

export const link = defineType({
  name: "link",
  title: "Link",
  type: "object",
  fields: [
    defineField({
      name: "label",
      title: "Label",
      type: "string",
      validation: (rule) => rule.required().max(80),
    }),
    defineField({
      name: "linkType",
      title: "Link type",
      type: "string",
      options: {
        list: [
          { title: "Internal path", value: "internal" },
          { title: "External URL", value: "external" },
        ],
        layout: "radio",
      },
      initialValue: "internal",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "href",
      title: "Path or URL",
      type: "string",
      description: "Internal: /about/ — External: https://…",
      validation: (rule) =>
        rule.required().custom((value, context) => {
          const parent = context.parent as { linkType?: string } | undefined;
          const href = typeof value === "string" ? value : null;
          if (parent?.linkType === "external") {
            return isValidAbsoluteUrl(href) || "Enter a valid absolute URL (https://…).";
          }
          return isValidInternalPath(href) || "Enter a valid internal path starting with /.";
        }),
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
