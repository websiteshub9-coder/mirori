import { defineField, defineType } from "sanity";

import { isValidHref } from "@/sanity/lib/validation";

export const orbitNode = defineType({
  name: "orbitNode",
  title: "Orbiting label",
  type: "object",
  fields: [
    defineField({
      name: "label",
      title: "Label",
      type: "string",
      validation: (rule) => [
        rule.required().error("Add the text visitors will see."),
        rule.max(40),
      ],
    }),
    defineField({
      name: "iconKey",
      title: "Icon name",
      type: "string",
      description: "Type one of: spin, sparkle, camera, wedding, lighting, booth, party, calendar.",
      validation: (rule) => rule.max(40),
    }),
    defineField({
      name: "service",
      title: "Linked service",
      type: "reference",
      to: [{ type: "service" }],
      description: "Preferred destination — uses the published service page when set.",
    }),
    defineField({
      name: "href",
      title: "Link if no service is chosen",
      type: "string",
      description:
        "Optional path or URL used when no service is selected (e.g. /gallery/, /contact/).",
      validation: (rule) =>
        rule.custom((value) => {
          if (!value?.trim()) return true;
          return isValidHref(value) || "Enter a valid path or URL.";
        }),
    }),
    defineField({
      name: "orbit",
      title: "Orbit ring",
      type: "string",
      options: {
        list: [
          { title: "Inner", value: "inner" },
          { title: "Middle", value: "middle" },
          { title: "Outer", value: "outer" },
        ],
        layout: "radio",
      },
      initialValue: "middle",
      validation: (rule) => rule.required().error("Choose a ring."),
    }),
    defineField({
      name: "enabled",
      title: "Enabled",
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "sortOrder",
      title: "Display order",
      type: "number",
      description: "Lower numbers appear earlier around the ring.",
      validation: (rule) => rule.integer().min(0).max(99),
    }),
  ],
  preview: {
    select: {
      title: "label",
      orbit: "orbit",
      enabled: "enabled",
    },
    prepare({ title, orbit, enabled }) {
      return {
        title: title || "Orbit node",
        subtitle: `${orbit || "middle"}${enabled === false ? " · Hidden" : ""}`,
      };
    },
  },
});
