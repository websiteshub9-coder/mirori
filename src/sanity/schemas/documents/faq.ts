import { defineField, defineType } from "sanity";

export const faq = defineType({
  name: "faq",
  title: "Question",
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "relations", title: "Related content" },
  ],
  fields: [
    defineField({
      name: "question",
      title: "Question",
      type: "string",
      group: "content",
      validation: (rule) => [rule.required().error("Add the question."), rule.max(200)],
    }),
    defineField({
      name: "answer",
      title: "Answer",
      type: "richTextSimple",
      group: "content",
      validation: (rule) => rule.required().error("Add an answer."),
    }),
    defineField({
      name: "answerPlain",
      title: "Answer (legacy plain text)",
      type: "text",
      rows: 4,
      group: "content",
      hidden: true,
      description: "Phase 1 field. Prefer richTextSimple answer.",
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "string",
      group: "content",
      options: {
        list: [
          { title: "General", value: "general" },
          { title: "Booking", value: "booking" },
          { title: "Pricing", value: "pricing" },
          { title: "Technical", value: "technical" },
          { title: "Travel", value: "travel" },
          { title: "Other", value: "other" },
        ],
      },
      initialValue: "general",
    }),
    defineField({
      name: "relatedService",
      title: "Related service",
      type: "reference",
      group: "relations",
      to: [{ type: "service" }],
      weak: true,
      description: "Optional — makes this FAQ service-specific.",
    }),
    defineField({
      name: "featured",
      title: "Feature this",
      type: "boolean",
      group: "content",
      initialValue: false,
    }),
    defineField({
      name: "sortOrder",
      title: "Display order",
      type: "number",
      group: "content",
      initialValue: 0,
      validation: (rule) => rule.integer(),
    }),
  ],
  orderings: [
    {
      title: "Display order",
      name: "sortOrderAsc",
      by: [
        { field: "sortOrder", direction: "asc" },
        { field: "question", direction: "asc" },
      ],
    },
  ],
  preview: {
    select: { title: "question", subtitle: "category" },
  },
});
