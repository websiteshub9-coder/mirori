import { defineArrayMember, defineField, defineType } from "sanity";

export const footerNavGroup = defineType({
  name: "footerNavGroup",
  title: "Footer navigation group",
  type: "object",
  fields: [
    defineField({
      name: "title",
      title: "Group title",
      type: "string",
      validation: (rule) => rule.required().max(40),
    }),
    defineField({
      name: "links",
      title: "Links",
      type: "array",
      of: [defineArrayMember({ type: "link" })],
      validation: (rule) => rule.min(1),
    }),
  ],
  preview: {
    select: { title: "title", links: "links" },
    prepare({ title, links }) {
      const count = Array.isArray(links) ? links.length : 0;
      return {
        title: title || "Footer group",
        subtitle: `${count} link${count === 1 ? "" : "s"}`,
      };
    },
  },
});
