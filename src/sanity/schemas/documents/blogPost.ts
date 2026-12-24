import { defineArrayMember, defineField, defineType } from "sanity";

import { validateDescriptiveMediaRef } from "../../lib/media-field-validation";

/**
 * Blog / news posts.
 * AI-assisted drafts must remain unpublished until an authorized editor publishes.
 * Do not implement an AI writing agent in this phase.
 */
export const blogPost = defineType({
  name: "blogPost",
  title: "Article",
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "meta", title: "Author and topics" },
    { name: "relations", title: "Related content" },
    { name: "seo", title: "Search engine settings" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      group: "content",
      validation: (rule) => [
        rule.required().error("Add a title before publishing."),
        rule.max(140),
      ],
    }),
    defineField({
      name: "slug",
      title: "Page address",
      type: "slug",
      description:
        "Click “Generate” to create it from the title. Avoid changing it on a live page: old links to it stop working.",
      group: "content",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required().error("Click “Generate” to create the page address."),
    }),
    defineField({
      name: "featuredImage",
      title: "Cover image",
      type: "mediaRef",
      description:
        "The large photo at the top of the article and on the blog page. Landscape works best. Add alt text.",
      group: "content",
      validation: (rule) => rule.custom((value) => validateDescriptiveMediaRef(value)),
    }),
    defineField({
      name: "excerpt",
      title: "Short summary",
      type: "text",
      description: "One or two sentences shown on the blog page and in search results.",
      rows: 3,
      group: "content",
      validation: (rule) => rule.max(300),
    }),
    defineField({
      name: "body",
      title: "Article text",
      type: "richText",
      group: "content",
    }),
    defineField({
      name: "publishedAt",
      title: "Publication date",
      type: "datetime",
      description:
        "The date shown on the article. Without a date, the article stays hidden even after you click Publish.",
      group: "content",
      initialValue: () => new Date().toISOString(),
      validation: (rule) =>
        rule
          .custom((value) =>
            value ? true : "Add a date, or this article will not appear on the website.",
          )
          .warning(),
    }),
    defineField({
      name: "authorName",
      title: "Author",
      type: "string",
      group: "meta",
      validation: (rule) => rule.max(80),
      description: "Display name. Use a real Mirori author identity.",
    }),
    defineField({
      name: "categories",
      title: "Categories",
      type: "array",
      group: "meta",
      of: [defineArrayMember({ type: "reference", to: [{ type: "blogCategory" }] })],
    }),
    defineField({
      name: "tags",
      title: "Tags",
      type: "array",
      group: "meta",
      of: [defineArrayMember({ type: "string" })],
      options: { layout: "tags" },
    }),
    defineField({
      name: "featured",
      title: "Feature on the blog page",
      type: "boolean",
      group: "meta",
      initialValue: false,
      description: "Show this published post as the lead article. Only one should be featured.",
    }),
    defineField({
      name: "updatedAt",
      title: "Updated date",
      type: "datetime",
      description: "Optional. Fill this in after a meaningful update to an older article.",
      group: "meta",
    }),
    defineField({
      name: "aiGeneratedDraft",
      title: "AI-generated draft",
      type: "boolean",
      description: "A reminder for your team that this text still needs a human check.",
      group: "meta",
      initialValue: false,
    }),
    defineField({
      name: "relatedServices",
      title: "Related services",
      type: "array",
      group: "relations",
      of: [defineArrayMember({ type: "reference", to: [{ type: "service" }] })],
    }),
    defineField({
      name: "relatedArticles",
      title: "Related articles",
      type: "array",
      group: "relations",
      of: [defineArrayMember({ type: "reference", to: [{ type: "blogPost" }] })],
      validation: (rule) => rule.max(6),
    }),
    defineField({
      name: "seo",
      title: "Search engine settings",
      type: "seo",
      group: "seo",
    }),
  ],
  orderings: [
    {
      title: "Published date, newest",
      name: "publishedAtDesc",
      by: [{ field: "publishedAt", direction: "desc" }],
    },
  ],
  preview: {
    select: {
      title: "title",
      subtitle: "publishedAt",
      ai: "aiGeneratedDraft",
      media: "featuredImage.sanityImage",
    },
    prepare({ title, subtitle, ai, media }) {
      const date = subtitle
        ? new Date(subtitle).toLocaleDateString("en-GB", { dateStyle: "medium" })
        : "No publication date: hidden from the website";
      return {
        title: title || "Article without a title",
        subtitle: [ai ? "AI draft" : null, date].filter(Boolean).join(" · "),
        media,
      };
    },
  },
});
