import { draftMode } from "next/headers";

import {
  getBlogCategories,
  getBlogIndexPage,
  getBlogPostBySlug,
  getBlogPosts,
} from "@/sanity/lib/content";
import { isSanityConfigured } from "@/sanity/env";
import { sanityFetch } from "@/sanity/client";
import { blogSlugsQuery, contentTags } from "@/sanity/queries";
import {
  devBlogCategoriesFixture,
  devBlogIndexPageFixture,
  devBlogPostsFixture,
  getDevBlogPostBySlug,
  listDevBlogSlugs,
  shouldUseDevFixtures,
} from "@/sanity/fixtures/development";
import type {
  BlogCategoryContent,
  BlogPostCardContent,
  BlogPostDetailContent,
  SimpleListingPageContent,
} from "@/types/content";

export type BlogIndexData = {
  page: SimpleListingPageContent;
  posts: BlogPostCardContent[];
  categories: BlogCategoryContent[];
  usingFixtures: boolean;
};

export type BlogArticleData = {
  post: BlogPostDetailContent;
  usingFixtures: boolean;
};

async function resolvePreview(): Promise<boolean> {
  try {
    return (await draftMode()).isEnabled;
  } catch {
    return false;
  }
}

const emptyIndexFallback: SimpleListingPageContent = {
  heading: "Blog",
  introduction: "Articles and inspiration will appear here once published in Sanity.",
};

export async function loadBlogIndexData(): Promise<BlogIndexData> {
  const preview = await resolvePreview();
  const usingFixtures = shouldUseDevFixtures();

  const [page, posts, categories] = await Promise.all([
    getBlogIndexPage({ preview }),
    getBlogPosts({ preview }),
    getBlogCategories({ preview }),
  ]);

  const sanityPresent = Boolean(
    page || (posts && posts.length > 0) || (categories && categories.length > 0),
  );

  const fixturePosts: BlogPostCardContent[] = devBlogPostsFixture;

  return {
    page: page ?? (usingFixtures ? devBlogIndexPageFixture : emptyIndexFallback),
    posts: posts?.length ? posts : usingFixtures ? fixturePosts : [],
    categories: categories?.length
      ? categories
      : usingFixtures
        ? devBlogCategoriesFixture
        : [],
    usingFixtures: usingFixtures && !sanityPresent && !isSanityConfigured(),
  };
}

export async function loadBlogArticleData(
  slug: string,
): Promise<BlogArticleData | null> {
  const preview = await resolvePreview();
  const usingFixtures = shouldUseDevFixtures();

  let post = await getBlogPostBySlug(slug, { preview });

  if (!post && usingFixtures) {
    post = getDevBlogPostBySlug(slug);
  }

  if (!post) return null;

  return {
    post,
    usingFixtures: usingFixtures && !isSanityConfigured(),
  };
}

export async function listBlogSlugsForStaticParams(): Promise<string[]> {
  if (shouldUseDevFixtures() || !isSanityConfigured()) {
    return listDevBlogSlugs();
  }

  const rows = await sanityFetch<Array<{ slug: string }>>({
    query: blogSlugsQuery,
    tags: [contentTags.blog],
  });

  const slugs = (rows ?? []).map((row) => row.slug).filter(Boolean);
  // Cache Components require at least one static param at build time.
  return slugs.length > 0 ? slugs : ["__pending__"];
}