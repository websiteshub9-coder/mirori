import { defineField, defineType } from "sanity";

import { pageOrWebAddress } from "../../lib/link-rules";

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
        rule.required().warning("The link stays hidden until you add its text."),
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
    }),
    defineField({
      name: "href",
      title: "Link",
      type: "string",
      description: "This website: /about/. Another website: https://…",
      validation: (rule) => [
        rule.required().warning("The link stays hidden until you add an address."),
        pageOrWebAddress(rule),
      ],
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
