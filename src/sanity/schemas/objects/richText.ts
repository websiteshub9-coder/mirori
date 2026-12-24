import { defineArrayMember, defineField, defineType } from "sanity";

import { validateDescriptiveMediaRef } from "../../lib/media-field-validation";

/**
 * Portable Text for long-form editable content.
 * No raw HTML — marks and styles are constrained.
 */
export const portableTextBlocks = [
  defineArrayMember({
    type: "block",
    styles: [
      { title: "Paragraph", value: "normal" },
      { title: "Large heading", value: "h2" },
      { title: "Medium heading", value: "h3" },
      { title: "Small heading", value: "h4" },
      { title: "Quote", value: "blockquote" },
    ],
    lists: [
      { title: "Bullet", value: "bullet" },
      { title: "Numbered", value: "number" },
    ],
    marks: {
      decorators: [
        { title: "Bold", value: "strong" },
        { title: "Italic", value: "em" },
        { title: "Underline", value: "underline" },
      ],
      annotations: [
        {
          name: "link",
          type: "object",
          title: "Link",
          fields: [
            defineField({
              name: "href",
              title: "Link",
              type: "string",
              validation: (rule) =>
                rule.required().warning("Add a link, e.g. /contact/ or https://… Without one, the words are shown as normal text."),
            }),
            defineField({
              name: "openInNewTab",
              title: "Open in a new browser tab",
              type: "boolean",
              initialValue: false,
            }),
          ],
        },
      ],
    },
  }),
  defineArrayMember({
    type: "mediaRef",
    title: "Image",
    validation: (rule) => rule.custom((value) => validateDescriptiveMediaRef(value)),
  }),
];

export const richText = defineType({
  name: "richText",
  title: "Text section",
  type: "array",
  of: portableTextBlocks,
});

/** Slightly lighter body without embedded media (FAQs, short answers). */
export const richTextSimple = defineType({
  name: "richTextSimple",
  title: "Text",
  type: "array",
  of: [
    defineArrayMember({
      type: "block",
      styles: [
        { title: "Paragraph", value: "normal" },
        { title: "Medium heading", value: "h3" },
      ],
      lists: [
        { title: "Bullet", value: "bullet" },
        { title: "Numbered", value: "number" },
      ],
      marks: {
        decorators: [
          { title: "Bold", value: "strong" },
          { title: "Italic", value: "em" },
        ],
        annotations: [
          {
            name: "link",
            type: "object",
            title: "Link",
            fields: [
              defineField({
                name: "href",
                title: "Link",
                type: "string",
                validation: (rule) =>
                  rule.required().warning("Add a link, e.g. /contact/ or https://… Without one, the words are shown as normal text."),
              }),
              defineField({
                name: "openInNewTab",
                title: "Open in a new browser tab",
                type: "boolean",
                initialValue: false,
              }),
            ],
          },
        ],
      },
    }),
  ],
});
