"use client";

import { useMemo, useState } from "react";

import { BlogCard } from "@/features/blog/components/blog-card";
import type { BlogCategoryContent, BlogPostCardContent } from "@/types/content";

type Props = {
  posts: BlogPostCardContent[];
  categories: BlogCategoryContent[];
};

export function BlogBrowser({ posts, categories }: Props) {
  const [categorySlug, setCategorySlug] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter((post) => {
      if (categorySlug) {
        const slugs = (post.categories ?? []).map((c) => c.slug);
        if (!slugs.includes(categorySlug)) return false;
      }
      if (!q) return true;
      const haystack = [post.title, post.excerpt, ...(post.tags ?? [])]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [categorySlug, posts, search]);

  if (posts.length === 0) {
    return (
      <p className="text-base text-muted">
        No published articles yet. Check back soon for event inspiration from Mirori.
      </p>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <label className="block max-w-md flex-1">
          <span className="text-xs font-semibold tracking-wide text-navy-800 uppercase">
            Search articles
          </span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by title or topic"
            className="mt-2 w-full rounded-lg border border-ivory-200 bg-white px-4 py-2.5 text-sm text-navy-900 shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500"
          />
        </label>
        {categories.length > 0 ? (
          <label className="block sm:min-w-[12rem]">
            <span className="text-xs font-semibold tracking-wide text-navy-800 uppercase">
              Category
            </span>
            <select
              value={categorySlug ?? ""}
              onChange={(event) =>
                setCategorySlug(event.target.value ? event.target.value : null)
              }
              className="mt-2 w-full rounded-lg border border-ivory-200 bg-white px-4 py-2.5 text-sm text-navy-900 shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500"
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category._id} value={category.slug}>
                  {category.title}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>

      {visible.length === 0 ? (
        <p className="text-base text-muted">No articles match your filters.</p>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((post) => (
            <li key={post._id}>
              <BlogCard post={post} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}