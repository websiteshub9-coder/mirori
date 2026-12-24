import Link from "next/link";
import { stegaClean } from "next-sanity";

import { PortableTextBody } from "@/components/content/portable-text-body";
import { CmsImage } from "@/components/media/cms-image";
import { HeroBreadcrumbs } from "@/components/hero/editorial-page-hero";
import { ClosingCtaBanner } from "@/components/sections/closing-cta-banner";
import { ServiceCard } from "@/components/cards/service-card";
import { BlogCard } from "@/features/blog/components/blog-card";
import { buildBlogJsonLd } from "@/features/blog/lib/blog-json-ld";
import { proposedRoutes } from "@/config/routes";
import { getSiteUrl } from "@/config/site";
import type { BlogPostDetailContent } from "@/types/content";

function formatDate(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(date);
}

type Props = {
  post: BlogPostDetailContent;
  usingFixtures?: boolean;
};

export function BlogArticleTemplate({ post }: Props) {
  const jsonLd = buildBlogJsonLd(post);
  const published = formatDate(post.publishedAt);
  const updated = formatDate(post.updatedAt);
  const category = post.categories?.[0];
  const related = (post.relatedArticles ?? []).filter((article) => article.slug && article.slug !== post.slug);
  const services = post.relatedServices ?? [];
  const minutes = post.readingMinutes && post.readingMinutes > 0 ? post.readingMinutes : null;
  const shareUrl = new URL(post.seo?.canonicalPath?.trim() || `/blog/${post.slug}/`, getSiteUrl()).toString();
  const shareText = encodeURIComponent(stegaClean(post.title) || "Mirori");
  const encodedUrl = encodeURIComponent(shareUrl);
  const serviceHref = services[0]?.slug ? `/contact/?service=${services[0].slug}` : proposedRoutes.contact;

  return (
    <main>
      {jsonLd.map((entry) => (
        <script key={String(entry["@type"])} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(entry) }} />
      ))}

      <article>
        <header className="bg-soft-white">
          <div className="mx-auto w-full max-w-[var(--width-narrow)] px-6 pt-6 pb-10 lg:px-10 lg:pt-8">
            <HeroBreadcrumbs
              items={[
                { label: "Home", href: proposedRoutes.home },
                { label: "Blog", href: proposedRoutes.blog },
                { label: post.title },
              ]}
            />
            <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-xs tracking-[0.16em] text-secondary-text uppercase">
              {category ? <span className="font-semibold text-neon">{category.title}</span> : null}
              {published ? <time dateTime={post.publishedAt ?? undefined}>{published}</time> : null}
              {updated && updated !== published ? <span>Updated {updated}</span> : null}
              {minutes ? <span>{minutes} min read</span> : null}
            </div>
            <h1 className="mt-4 font-heading text-[2rem] leading-[1.15] font-medium text-navy-text sm:text-4xl lg:text-5xl">{post.title}</h1>
            {post.excerpt ? (
              <p className="mt-5 font-serif text-xl leading-relaxed text-navy-text/80">{post.excerpt}</p>
            ) : null}
            {post.authorName ? <p className="mt-5 font-sans text-sm text-navy-text">By {post.authorName}</p> : null}
          </div>
          {post.featuredImage ? (
            <figure className="mx-auto w-full max-w-[var(--width-narrow)] px-6 pb-2 lg:px-10">
              <div className="flex items-center justify-center overflow-hidden rounded-[1.25rem] bg-pale-blue px-3 py-3 sm:px-5 sm:py-5">
                <CmsImage
                  media={post.featuredImage}
                  priority
                  quality={90}
                  sizes="(max-width: 768px) calc(100vw - 4rem), 640px"
                  className="h-auto max-h-64 w-auto max-w-full rounded-xl object-contain sm:max-h-80"
                />
              </div>
            </figure>
          ) : null}
        </header>

        <div className="mx-auto w-full max-w-[var(--width-narrow)] px-6 py-12 lg:px-10">
          <PortableTextBody value={post.body} headings="article" />
        </div>
      </article>

      <section aria-label="Share and topics" className="border-t border-subtle-border">
        <div className="mx-auto flex w-full max-w-[var(--width-narrow)] flex-col gap-6 px-6 py-10 lg:px-10">
          {(post.tags ?? []).length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {post.tags?.map((tag) => (
                <li key={tag} className="rounded-full bg-pale-blue px-3 py-1 font-sans text-xs tracking-wide text-navy-text uppercase">
                  {tag}
                </li>
              ))}
            </ul>
          ) : null}
          <div className="flex flex-wrap gap-4 font-sans text-sm font-semibold">
            <a className="text-neon hover:text-turquoise" target="_blank" rel="noopener noreferrer" href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${shareText}`}>
              Share on X
            </a>
            <a className="text-neon hover:text-turquoise" target="_blank" rel="noopener noreferrer" href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}>
              Share on Facebook
            </a>
            <a className="text-neon hover:text-turquoise" target="_blank" rel="noopener noreferrer" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}>
              Share on LinkedIn
            </a>
            <a className="text-neon hover:text-turquoise" href={`mailto:?subject=${shareText}&body=${encodedUrl}`}>
              Email this article
            </a>
          </div>
          <Link href={proposedRoutes.blog} className="font-sans text-sm font-semibold text-navy-text underline decoration-turquoise/60 underline-offset-4">
            Back to the blog
          </Link>
        </div>
      </section>

      {services.length > 0 ? (
        <section className="bg-pale-blue py-16" aria-labelledby="related-experiences-heading">
          <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
            <h2 id="related-experiences-heading" className="font-heading text-3xl text-navy-text">Related experiences</h2>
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
        <section className="bg-white py-16" aria-labelledby="related-articles-heading">
          <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
            <h2 id="related-articles-heading" className="font-heading text-3xl text-navy-text">More to read</h2>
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

      <ClosingCtaBanner
        idPrefix="article"
        heading="Planning something similar?"
        description="Tell Mirori about your event and the team will help you choose the right experience."
        cta={{ label: "Enquire", href: serviceHref, style: "primary" }}
      />
    </main>
  );
}
