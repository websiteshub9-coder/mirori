import { stegaClean } from "next-sanity";

import { ClosingCtaBanner } from "@/components/sections/closing-cta-banner";
import { EditorialPageHero } from "@/components/hero/editorial-page-hero";
import { BlogBrowser } from "@/features/blog/components/blog-browser";
import { proposedRoutes } from "@/config/routes";
import { splitHeadingAccent } from "@/lib/content/heading-accent";
import type {
  BlogCategoryContent,
  BlogPostCardContent,
  SimpleListingPageContent,
} from "@/types/content";

type Props = {
  page: SimpleListingPageContent;
  posts: BlogPostCardContent[];
  categories: BlogCategoryContent[];
  usingFixtures?: boolean;
};

export function BlogIndexTemplate({ page, posts, categories }: Props) {
  const heading = page.heading?.trim() || page.title?.trim() || "Ideas for unforgettable events";
  const featured = posts.find((post) => post.featured) ?? null;
  const heroMedia = page.heroMedia ?? featured?.featuredImage ?? null;
  const cta = page.cta?.label && page.cta.href
    ? page.cta
    : { label: "Plan an event", href: proposedRoutes.contact, style: "primary" as const };

  return (
    <main>
      <EditorialPageHero
        idPrefix="blog"
        breadcrumbs={[
          { label: "Home", href: proposedRoutes.home },
          { label: "Blog" },
        ]}
        eyebrow={page.eyebrow?.trim() || "Insights & inspiration"}
        heading={heading}
        headingAccent={splitHeadingAccent(heading, page.headingAccent)}
        description={page.introduction}
        primaryCta={{ ...cta, href: cta.href || proposedRoutes.contact }}
        secondaryCta={{ label: "Browse articles", href: "#articles", style: "text" }}
        media={heroMedia}
      />

      <BlogBrowser posts={posts} categories={categories} featuredId={featured?._id ?? null} />

      <ClosingCtaBanner
        idPrefix="blog"
        heading="Planning an event?"
        description="Share your brief with Mirori for tailored photo booth, photography or equipment options."
        cta={{
          label: stegaClean(page.cta?.label)?.trim() || "Get a Quote",
          href: proposedRoutes.contact,
          style: "primary",
        }}
      />
    </main>
  );
}
