import { defineArrayMember, defineField, defineType } from "sanity";

import { portableTextBlocks } from "./richText";

const text = (name: string, title: string, description?: string) =>
  defineField({ name, title, type: "string", description, validation: (rule) => rule.max(200) });

/** The list of cookies and browser storage in the Cookie Policy. */
export const cookieTable = defineType({
  name: "cookieTable",
  title: "Cookie list",
  type: "object",
  fields: [
    defineField({
      name: "rows",
      title: "Cookies and storage",
      type: "array",
      of: [
        defineArrayMember({
          name: "cookieRow",
          title: "Entry",
          type: "object",
          fields: [
            defineField({
              name: "name",
              title: "Name",
              type: "string",
              validation: (rule) => rule.required().warning("This entry stays hidden until you add a name."),
            }),
            text("kind", "Type", "e.g. Cookie, or Browser storage (local)"),
            text("provider", "Provider"),
            text("purpose", "What it does"),
            text("duration", "How long"),
            text("category", "Category", "e.g. Necessary, or Analytics"),
          ],
          preview: { select: { title: "name", subtitle: "category" } },
        }),
      ],
      description:
        "Describes what the website uses. Changing it does not switch anything on or off, so ask your developer when the list may be out of date.",
    }),
  ],
  preview: {
    select: { rows: "rows" },
    prepare: ({ rows }) => ({
      title: "Cookie list",
      subtitle: `${Object.keys((rows as object | undefined) ?? {}).length} entries`,
    }),
  },
});

const PANELS = [
  { title: "Contact details (from Website settings)", value: "contact" },
  { title: "How long enquiries are kept (from Website settings)", value: "retention" },
  { title: "The visitor’s cookie choice, with buttons", value: "cookieChoices" },
];

/** A box the website fills in by itself, so a detail is only ever changed in one place. */
export const policyPanel = defineType({
  name: "policyPanel",
  title: "Automatic box",
  type: "object",
  fields: [
    defineField({
      name: "kind",
      title: "What to show",
      type: "string",
      options: { list: PANELS, layout: "radio" },
      validation: (rule) => rule.required().warning("Choose what to show. Until then the box stays hidden."),
    }),
  ],
  preview: {
    select: { kind: "kind" },
    prepare: ({ kind }) => ({
      title: PANELS.find((panel) => panel.value === kind)?.title ?? "Automatic box",
    }),
  },
});

export const policyText = defineType({
  name: "policyText",
  title: "Policy text",
  type: "array",
  of: [
    ...portableTextBlocks,
    defineArrayMember({ type: "cookieTable" }),
    defineArrayMember({ type: "policyPanel" }),
  ],
});
