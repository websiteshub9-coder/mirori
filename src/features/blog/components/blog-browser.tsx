"use client";

import { useMemo, useState } from "react";

import { FilterChips } from "@/components/ui/filter-chips";
import { SearchField } from "@/components/ui/search-field";
import { BlogCard } from "@/features/blog/components/blog-card";
import type { BlogCategoryContent, BlogPostCardContent } from "@/types/content";

type Props = {
  posts: BlogPostCardContent[];
  categories: BlogCategoryContent[];
  featuredId?: string | null;
};

export function BlogBrowser({ posts, categories, featuredId }: Props) {
  const [categorySlug, setCategorySlug] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const featured = featuredId ? posts.find((post) => post._id === featuredId) ?? null : null;

  const visible = useMemo(() => {
    const terms = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return posts.filter((post) => {
      if (featured && !categorySlug && terms.length === 0 && post._id === featured._id) return false;
      if (categorySlug && !(post.categories ?? []).some((category) => category.slug === categorySlug)) {
        return false;
      }
      if (terms.length === 0) return true;
      const haystack = [post.title, post.excerpt, ...(post.tags ?? [])].filter(Boolean).join(" ").toLowerCase();
      return terms.every((term) => haystack.includes(term));
    });
  }, [categorySlug, featured, posts, search]);

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const post of posts) {
      for (const category of post.categories ?? []) {
        map.set(category.slug, (map.get(category.slug) ?? 0) + 1);
      }
    }
    return map;
  }, [posts]);

  if (posts.length === 0) {
    return (
      <section id="articles" className="scroll-mt-24 bg-white py-16 sm:py-20">
        <p className="mx-auto w-full max-w-[var(--width-wide)] px-6 text-base text-secondary-text lg:px-10">
          No published articles yet. Check back soon for event inspiration from Mirori.
        </p>
      </section>
    );
  }

  const filtering = Boolean(categorySlug || search.trim());

  return (
    <section id="articles" aria-labelledby="blog-articles-heading" className="scroll-mt-24 bg-white py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
        {featured && !filtering ? (
          <div className="mb-14">
            <p className="font-sans text-[0.7rem] font-semibold tracking-[0.22em] text-navy-text uppercase">Featured</p>
            <div className="mt-5">
              <BlogCard post={featured} featured />
            </div>
          </div>
        ) : null}

        <div className="flex flex-col gap-4 border-y border-subtle-border py-5 xl:flex-row xl:items-center xl:justify-between">
          <div className="min-w-0 xl:flex-1">
            <FilterChips
              label="Filter articles by category"
              countNoun="articles"
              selected={categorySlug}
              onSelect={setCategorySlug}
              options={[
                { value: null, label: "All articles", count: posts.length },
                ...categories.map((category) => ({
                  value: category.slug,
                  label: category.title,
                  count: counts.get(category.slug) ?? 0,
                })),
              ]}
            />
          </div>
          <SearchField
            id="blog-search"
            label="Search articles"
            value={search}
            onChange={setSearch}
            placeholder="Search by title or topic"
            className="sm:w-72 xl:w-74"
          />
        </div>

        <p className="mt-6 font-sans text-sm text-secondary-text" aria-live="polite">
          {filtering
            ? `Showing ${visible.length} of ${posts.length} articles`
            : `Showing ${visible.length} ${visible.length === 1 ? "article" : "articles"}`}
        </p>

        {filtering ? (
          <button
            type="button"
            onClick={() => {
              setCategorySlug(null);
              setSearch("");
            }}
            className="mt-3 font-sans text-sm font-semibold text-neon underline decoration-turquoise/60 underline-offset-4"
          >
            Clear filters
          </button>
        ) : null}

        {visible.length === 0 ? (
          <p role="status" className="mt-10 text-base text-secondary-text">
            No articles match your filters.
          </p>
        ) : (
          <>
            <h2 id="blog-articles-heading" className="mt-8 font-heading text-3xl text-navy-text">
              {filtering ? "Matching articles" : "Latest articles"}
            </h2>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((post) => (
                <li key={post._id}>
                  <BlogCard post={post} />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
