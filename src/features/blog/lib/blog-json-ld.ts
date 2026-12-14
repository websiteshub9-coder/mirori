import { getSiteUrl } from "@/config/site";
import { portableTextToParagraphs } from "@/lib/content/portable-text";
import { resolveMediaRef } from "@/sanity/lib/media";
import type { BlogPostDetailContent } from "@/types/content";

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