import { defineArrayMember, defineField, defineType } from "sanity";

import { sectionBaseFields } from "./sectionFields";

export const experienceOrbitSection = defineType({
  name: "experienceOrbitSection",
  title: "Rotating experiences",
  type: "object",
  fields: [
    ...sectionBaseFields,
    defineField({
      name: "eyebrow",
      title: "Small heading above the title",
      type: "string",
      description: 'e.g. "THE MIRORI EXPERIENCE"',
      validation: (rule) => rule.max(60),
    }),
    defineField({
      name: "centreLabel",
      title: "Word in the centre",
      type: "string",
      description: "Defaults to MIRORI when empty.",
      validation: (rule) => rule.max(24),
    }),
    defineField({
      name: "animationPreset",
      title: "Animation pace",
      type: "string",
      options: {
        list: [
          { title: "Calm", value: "calm" },
          { title: "Standard", value: "standard" },
          { title: "Lively", value: "lively" },
        ],
        layout: "radio",
      },
      initialValue: "standard",
    }),
    defineField({
      name: "nodes",
      title: "Orbiting labels",
      type: "array",
      of: [defineArrayMember({ type: "orbitNode" })],
      validation: (rule) => rule.min(3).max(12),
    }),
  ],
  preview: {
    select: {
      title: "heading",
      visible: "visible",
      nodes: "nodes",
    },
    prepare({ title, visible, nodes }) {
      const count = Array.isArray(nodes) ? nodes.length : 0;
      return {
        title: title || "Experience orbit",
        subtitle:
          visible === false
            ? "Experience orbit · Hidden"
            : `Experience orbit · ${count} node${count === 1 ? "" : "s"}`,
      };
    },
  },
});
