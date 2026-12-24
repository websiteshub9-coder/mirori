import { defineField, defineType } from "sanity";

import { sectionBaseFields } from "./sectionFields";

export const richTextSection = defineType({
  name: "richTextSection",
  title: "Text section",
  type: "object",
  fields: [
    ...sectionBaseFields,
    defineField({
      name: "body",
      title: "Page content",
      type: "richText",
    }),
  ],
  preview: {
    select: { title: "heading", visible: "visible" },
    prepare({ title, visible }) {
      return {
        title: title || "Rich text",
        subtitle: visible === false ? "Rich text · Hidden" : "Rich text section",
      };
    },
  },
});
