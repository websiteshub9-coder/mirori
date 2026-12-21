import { defineArrayMember, defineField, defineType } from "sanity";

import { validateDescriptiveMediaRef } from "../../lib/media-field-validation";

/**
 * Blog / news posts.
 * AI-assisted drafts must remain unpublished until an authorized editor publishes.
 * Do not implement an AI writing agent in this phase.
 */
export const blogPost = defineType({
  name: "blogPost",
  title: "Blog Post",
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "meta", title: "Publishing" },
    { name: "relations", title: "Related" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      group: "content",
      validation: (rule) => rule.required().max(140),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      group: "content",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "excerpt",
      title: "Excerpt",
      type: "text",
      rows: 3,
      group: "content",
      validation: (rule) => rule.max(300),
    }),
    defineField({
      name: "body",
      title: "Body",
      type: "richText",
      group: "content",
    }),
    defineField({
      name: "featuredImage",
      title: "Featured image",
      type: "mediaRef",
      group: "content",
      description: "Optional. When uploaded, add descriptive alt text.",
      validation: (rule) => rule.custom((value) => validateDescriptiveMediaRef(value)),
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
      name: "publishedAt",
      title: "Published date",
      type: "datetime",
      group: "meta",
      description: "Set this to publish the post. Leave empty to keep it off the public site.",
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
      group: "meta",
    }),
    defineField({
      name: "aiGeneratedDraft",
      title: "AI-generated draft",
      type: "boolean",
      group: "meta",
      initialValue: false,
      description:
        "Mark AI-assisted content. Keep unpublished until an authorized Mirori editor reviews and publishes.",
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
      title: "SEO",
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
    },
    prepare({ title, subtitle, ai }) {
      return {
        title: title || "Blog post",
        subtitle: [ai ? "AI draft" : null, subtitle].filter(Boolean).join(" · "),
      };
    },
  },
});
