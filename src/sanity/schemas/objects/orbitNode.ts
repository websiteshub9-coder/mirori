import { defineField, defineType } from "sanity";

import { pageOrWebAddress } from "../../lib/link-rules";
import { iconOptions } from "./experienceIconOptions";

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
        rule.required().warning("The label stays hidden until you add its text."),
        rule.max(40),
      ],
    }),
    defineField({
      name: "iconKey",
      title: "Icon",
      type: "string",
      description: "Optional. Leave empty for a sparkle.",
      options: {
        list: iconOptions(
          "sparkle", "spin", "camera", "wedding", "lighting", "booth", "party", "calendar", "accessories", "supplies", "team",
        ),
      },
    }),
    defineField({
      name: "service",
      title: "Linked service",
      type: "reference",
      to: [{ type: "service" }],
      description: "Optional. The label then opens this service’s page.",
    }),
    defineField({
      name: "href",
      title: "Link if no service is chosen",
      type: "string",
      description:
        "Optional, e.g. /gallery/. Leave both empty to open the contact page.",
      validation: (rule) => pageOrWebAddress(rule),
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
