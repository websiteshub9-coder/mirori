import { defineArrayMember, defineField, defineType } from "sanity";

import { pageSectionMembers } from "../sections";

/**
 * Homepage singleton with a discriminated section array.
 * Frontend renders by `_type` via the section registry — never free-form component names.
 */
export const homepage = defineType({
  name: "homepage",
  title: "Homepage",
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Internal title",
      type: "string",
      initialValue: "Homepage",
      group: "content",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "sections",
      title: "Sections",
      type: "array",
      group: "content",
      of: pageSectionMembers.map((member) => defineArrayMember(member)),
      description:
        "Add, reorder, and toggle sections. Only registered section types are allowed.",
    }),
    defineField({
      name: "seo",
      title: "SEO",
      type: "seo",
      group: "seo",
    }),
  ],
  preview: {
    select: { title: "title" },
    prepare({ title }) {
      return { title: title || "Homepage" };
    },
  },
});
