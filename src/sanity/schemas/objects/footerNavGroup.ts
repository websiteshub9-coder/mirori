import { defineArrayMember, defineField, defineType } from "sanity";

export const footerNavGroup = defineType({
  name: "footerNavGroup",
  title: "Link column",
  type: "object",
  fields: [
    defineField({
      name: "title",
      title: "Group title",
      type: "string",
      validation: (rule) => [rule.required().warning("Add a title, so that visitors know what the links are."), rule.max(40)],
    }),
    defineField({
      name: "links",
      title: "Links",
      type: "array",
      of: [defineArrayMember({ type: "link" })],
      validation: (rule) => rule.min(1).warning("Add at least one link, or remove this column."),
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
