import { defineField, defineType } from "sanity";

import { isValidAbsoluteUrl, isValidInternalPath } from "../../lib/validation";

export const link = defineType({
  name: "link",
  title: "Link",
  type: "object",
  fields: [
    defineField({
      name: "label",
      title: "Link text",
      type: "string",
      validation: (rule) => [
        rule.required().error("Add the text visitors will see."),
        rule.max(80),
      ],
    }),
    defineField({
      name: "linkType",
      title: "Link type",
      type: "string",
      options: {
        list: [
          { title: "A page on this website", value: "internal" },
          { title: "Another website", value: "external" },
        ],
        layout: "radio",
      },
      initialValue: "internal",
      validation: (rule) => rule.required().error("Choose the type of link."),
    }),
    defineField({
      name: "href",
      title: "Link",
      type: "string",
      description: "This website: /about/. Another website: https://…",
      validation: (rule) =>
        rule.required().custom((value, context) => {
          const parent = context.parent as { linkType?: string } | undefined;
          const href = typeof value === "string" ? value : null;
          if (parent?.linkType === "external") {
            return isValidAbsoluteUrl(href) || "Paste the full address, starting with https://";
          }
          return isValidInternalPath(href) || "Start with a slash, e.g. /about/";
        }),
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
