import Link from "next/link";

import { CmsImage } from "@/components/media/cms-image";
import { cn } from "@/lib/utils/cn";
import type { BlogPostCardContent } from "@/types/content";

function formatDate(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(date);
}

type Props = {
  post: BlogPostCardContent;
  featured?: boolean;
};

export function BlogCard({ post, featured = false }: Props) {
  const href = `/blog/${post.slug}/`;
  const dateLabel = formatDate(post.publishedAt);
  const category = post.categories?.[0]?.title;
  const minutes = post.readingMinutes && post.readingMinutes > 0 ? post.readingMinutes : null;

  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-[1.25rem] bg-white shadow-[var(--shadow-soft)] ring-1 ring-navy-950/5 transition duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-elevated)]",
        featured && "lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]",
      )}
    >
      <Link
        href={href}
        aria-label={`Read ${post.title}`}
        className={cn(
          "relative block overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon",
          featured ? "aspect-[16/10] lg:aspect-auto lg:min-h-[22rem]" : "aspect-[16/10]",
        )}
      >
        {post.featuredImage ? (
          <CmsImage
            media={post.featuredImage}
            fill
            sizes={featured ? "(max-width: 1024px) 100vw, 55vw" : "(max-width: 768px) 100vw, 33vw"}
            className="h-full w-full"
            imageClassName="transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full min-h-48 items-center justify-center bg-navy-800 font-sans text-sm text-white/75">
            Image coming soon
          </div>
        )}
      </Link>
      <div className={cn("flex flex-1 flex-col p-5", featured && "justify-center p-6 sm:p-8")}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-xs tracking-[0.14em] text-secondary-text uppercase">
          {category ? <span className="font-semibold text-neon">{category}</span> : null}
          {dateLabel ? <time dateTime={post.publishedAt ?? undefined}>{dateLabel}</time> : null}
          {minutes ? <span>{minutes} min read</span> : null}
        </div>
        <h2 className={cn("mt-3 font-serif leading-tight text-navy-text", featured ? "text-3xl sm:text-4xl" : "text-2xl")}>
          <Link
            href={href}
            className="hover:text-neon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon"
          >
            {post.title}
          </Link>
        </h2>
        {post.excerpt ? (
          <p className="mt-3 flex-1 font-sans text-sm leading-relaxed text-secondary-text">{post.excerpt}</p>
        ) : null}
        {post.authorName ? <p className="mt-3 font-sans text-sm text-navy-text">{post.authorName}</p> : null}
        <Link href={href} className="mt-5 font-sans text-sm font-semibold text-neon hover:text-turquoise">
          Read article →
        </Link>
      </div>
    </article>
  );
}
