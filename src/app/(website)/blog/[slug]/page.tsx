import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BlogArticleTemplate } from "@/features/blog/templates/blog-article-template";
import {
  listBlogSlugsForStaticParams,
  loadBlogArticleData,
} from "@/features/blog/load-blog";
import { buildMetadataFromSeo } from "@/lib/seo/metadata";
import { resolveMediaRef } from "@/sanity/lib/media";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export const instant = false;

export async function generateStaticParams() {
  const slugs = await listBlogSlugsForStaticParams();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await loadBlogArticleData(slug);
  const path = `/blog/${slug}/`;

  if (!data) {
    return buildMetadataFromSeo({
      fallbackTitle: "Article not found",
      fallbackDescription: "The requested Mirori article could not be found.",
      path,
    });
  }

  const post = data.post;
  const ogImage =
    post.seo?.ogImage?.publicUrl || resolveMediaRef(post.featuredImage)?.url || null;

  return buildMetadataFromSeo({
    seo: post.seo,
    fallbackTitle: post.title,
    fallbackDescription:
      post.excerpt?.trim() || "Mirori event inspiration and planning insights.",
    path: post.seo?.canonicalPath?.trim() || path,
    fallbackOgImageUrl: ogImage,
  });
}

export default async function BlogArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const data = await loadBlogArticleData(slug);
  if (!data) notFound();

  return <BlogArticleTemplate post={data.post} usingFixtures={data.usingFixtures} />;
}