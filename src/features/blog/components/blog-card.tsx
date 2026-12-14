import Link from "next/link";

import { CmsImage } from "@/components/media/cms-image";
import type { BlogPostCardContent } from "@/types/content";

function formatDate(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

type Props = {
  post: BlogPostCardContent;
};

export function BlogCard({ post }: Props) {
  const href = `/blog/${post.slug}/`;
  const dateLabel = formatDate(post.publishedAt);
  const category = post.categories?.[0]?.title;
  const isFixture =
    post._id.startsWith("dev-") || /fixture/i.test(post.title) || post.aiGeneratedDraft;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[1.1rem] bg-white shadow-[var(--shadow-soft)] ring-1 ring-navy-950/5 transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-elevated)]">
      <Link
        href={href}
        className="relative block aspect-[16/10] overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500"
      >
        {post.featuredImage ? (
          <CmsImage
            media={post.featuredImage}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="h-full w-full"
            imageClassName="transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-navy-800 text-sm text-ivory-200">
            Image coming soon
          </div>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        {isFixture ? (
          <p className="text-xs font-semibold tracking-wide text-gold-600 uppercase">
            Fixture article
          </p>
        ) : null}
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs tracking-wide text-muted uppercase">
          {category ? <span>{category}</span> : null}
          {dateLabel ? <time dateTime={post.publishedAt ?? undefined}>{dateLabel}</time> : null}
        </div>
        <h2 className="mt-2 font-serif text-2xl leading-tight text-navy-900">
          <Link
            href={href}
            className="hover:text-gold-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500"
          >
            {post.title}
          </Link>
        </h2>
        {post.excerpt ? (
          <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{post.excerpt}</p>
        ) : null}
        <Link
          href={href}
          className="mt-4 text-sm font-medium text-gold-600 hover:text-gold-500"
        >
          Read article →
        </Link>
      </div>
    </article>
  );
}