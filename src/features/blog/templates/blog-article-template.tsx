import Link from "next/link";

import { RichTextBlocks } from "@/components/content/rich-text-blocks";
import { CmsImage } from "@/components/media/cms-image";
import { ServiceCard } from "@/components/cards/service-card";
import { BlogCard } from "@/features/blog/components/blog-card";
import { buildBlogPostingJsonLd } from "@/features/blog/lib/blog-json-ld";
import { proposedRoutes } from "@/config/routes";
import type { BlogPostDetailContent } from "@/types/content";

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
  post: BlogPostDetailContent;
  usingFixtures?: boolean;
};

export function BlogArticleTemplate({ post, usingFixtures = false }: Props) {
  const jsonLd = buildBlogPostingJsonLd(post);
  const dateLabel = formatDate(post.publishedAt);
  const related = post.relatedArticles ?? [];
  const services = post.relatedServices ?? [];

  return (
    <main>
      {usingFixtures ? (
        <div className="bg-gold-500/15 px-4 py-2 text-center text-xs tracking-wide text-navy-900 uppercase">
          Development fixtures active — not production editorial content
        </div>
      ) : null}

      {post.aiGeneratedDraft ? (
        <div className="bg-navy-800 px-4 py-2 text-center text-xs tracking-wide text-ivory-100 uppercase">
          Draft content — confirm before publishing
        </div>
      ) : null}

      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      ) : null}

      <article>
        <header className="bg-navy-900 text-ivory-50">
          <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 py-10 lg:px-10 lg:py-16">
            <nav aria-label="Breadcrumb" className="text-xs tracking-wide text-ivory-200">
              <ol className="flex flex-wrap items-center gap-2">
                <li>
                  <Link href={proposedRoutes.home} className="hover:text-gold-400">
                    Home
                  </Link>
                </li>
                <li aria-hidden>/</li>
                <li>
                  <Link href={proposedRoutes.blog} className="hover:text-gold-400">
                    Blog
                  </Link>
                </li>
                <li aria-hidden>/</li>
                <li className="text-gold-400">{post.title}</li>
              </ol>
            </nav>
            <h1 className="mt-6 max-w-3xl font-serif text-4xl leading-tight sm:text-5xl">
              {post.title}
            </h1>
            <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ivory-200">
              {post.authorName ? <span>{post.authorName}</span> : null}
              {dateLabel ? (
                <time dateTime={post.publishedAt ?? undefined}>{dateLabel}</time>
              ) : null}
            </p>
          </div>
        </header>

        {post.featuredImage ? (
          <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
            <div className="relative -mt-8 overflow-hidden rounded-[1.25rem] shadow-[var(--shadow-elevated)] ring-1 ring-navy-950/10">
              <CmsImage
                media={post.featuredImage}
                fill
                priority
                className="aspect-[21/9] w-full"
                sizes="100vw"
              />
            </div>
          </div>
        ) : null}

        <div className="mx-auto w-full max-w-[var(--width-narrow)] px-6 py-12 lg:px-10">
          {post.excerpt ? (
            <p className="font-serif text-xl leading-relaxed text-navy-900">{post.excerpt}</p>
          ) : null}
          <RichTextBlocks
            value={post.body}
            className="mt-8"
            paragraphClassName="text-base leading-relaxed text-navy-900/90"
          />
        </div>
      </article>

      {services.length > 0 ? (
        <section className="bg-ivory-100 py-16">
          <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
            <h2 className="font-serif text-3xl text-navy-900">Related experiences</h2>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((service) => (
                <li key={service._id}>
                  <ServiceCard service={service} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {related.length > 0 ? (
        <section className="py-16">
          <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
            <h2 className="font-serif text-3xl text-navy-900">More to read</h2>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((article) => (
                <li key={article._id}>
                  <BlogCard post={article} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </main>
  );
}