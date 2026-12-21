import { getSiteUrl } from "@/config/site";
import { portableTextToParagraphs } from "@/lib/content/portable-text";
import { resolveMediaRef } from "@/sanity/lib/media";
import type { BlogPostDetailContent } from "@/types/content";

/** BlogPosting and breadcrumb JSON-LD using only factual CMS fields. */
export function buildBlogJsonLd(post: BlogPostDetailContent): Array<Record<string, unknown>> {
  const posting = buildBlogPostingJsonLd(post);
  if (!posting) return [];
  const home = new URL("/", getSiteUrl()).toString();
  const blog = new URL("/blog/", getSiteUrl()).toString();
  return [
    posting,
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: home },
        { "@type": "ListItem", position: 2, name: "Blog", item: blog },
        { "@type": "ListItem", position: 3, name: post.title, item: posting.url },
      ],
    },
  ];
}

/** BlogPosting JSON-LD using only factual CMS fields — no invented ratings or claims. */
export function buildBlogPostingJsonLd(post: BlogPostDetailContent) {
  const path = post.seo?.canonicalPath?.trim() || `/blog/${post.slug}/`;
  const url = new URL(path, getSiteUrl()).toString();
  const headline = post.title?.trim();
  if (!headline) return null;

  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline,
    url,
  };

  const description = post.excerpt?.trim() || post.seo?.metaDescription?.trim();
  if (description) data.description = description;

  if (post.authorName?.trim()) {
    data.author = { "@type": "Person", name: post.authorName.trim() };
  }

  if (post.publishedAt) data.datePublished = post.publishedAt;
  if (post.updatedAt) data.dateModified = post.updatedAt;

  const imageUrl = resolveMediaRef(post.featuredImage)?.url;
  if (imageUrl) data.image = imageUrl;

  const bodyText = portableTextToParagraphs(post.body).join(" ").trim();
  if (bodyText) data.articleBody = bodyText;

  return data;
}