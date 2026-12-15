import Link from "next/link";

import { RichTextBlocks } from "@/components/content/rich-text-blocks";
import { CmsImage } from "@/components/media/cms-image";
import { BackNav } from "@/components/navigation/back-nav";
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

export function BlogArticleTemplate({ post }: Props) {
  const jsonLd = buildBlogPostingJsonLd(post);
  const dateLabel = formatDate(post.publishedAt);
  const related = post.relatedArticles ?? [];
  const services = post.relatedServices ?? [];

  return (
    <main>
      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      ) : null}

      <article>
        <header className="border-b border-subtle-border bg-pale-blue text-navy-text">
          <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 py-10 lg:px-10 lg:py-14">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <nav aria-label="Breadcrumb" className="font-sans text-xs tracking-wide text-secondary-text">
                <ol className="flex flex-wrap items-center gap-2">
                  <li>
                    <Link href={proposedRoutes.home} className="hover:text-neon">
                      Home
                    </Link>
                  </li>
                  <li aria-hidden>/</li>
                  <li>
                    <Link href={proposedRoutes.blog} className="hover:text-neon">
                      Blog
                    </Link>
                  </li>
                  <li aria-hidden>/</li>
                  <li className="text-turquoise">{post.title}</li>
                </ol>
              </nav>
              <BackNav fallbackHref={proposedRoutes.blog} label="Back to blog" />
            </div>
            <h1 className="mt-6 max-w-3xl font-serif text-4xl leading-tight font-medium text-navy-text sm:text-5xl">
              {post.title}
            </h1>
            <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 font-sans text-sm text-secondary-text">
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
        <section className="bg-pale-blue py-16">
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