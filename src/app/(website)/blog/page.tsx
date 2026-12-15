import type { Metadata } from "next";

import { BlogIndexTemplate } from "@/features/blog/templates/blog-index-template";
import { loadBlogIndexData } from "@/features/blog/load-blog";
import { proposedRoutes } from "@/config/routes";
import { buildMetadataFromSeo } from "@/lib/seo/metadata";

export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const data = await loadBlogIndexData();
  const page = data.page;
  const path = page.seo?.canonicalPath?.trim() || proposedRoutes.blog;

  return buildMetadataFromSeo({
    seo: page.seo,
    fallbackTitle: page.heading?.trim() || page.title?.trim() || "Blog",
    fallbackDescription:
      page.introduction?.trim() || "Event inspiration and ideas from Mirori.",
    path,
  });
}

export default async function BlogIndexPage() {
  const data = await loadBlogIndexData();
  return (
    <BlogIndexTemplate
      page={data.page}
      posts={data.posts}
      categories={data.categories}
      usingFixtures={data.usingFixtures}
    />
  );
}