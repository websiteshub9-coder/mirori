import { PageHero } from "@/components/content/page-hero";
import { SectionHeading } from "@/components/sections/section-heading";
import { ButtonLink } from "@/components/ui/button-link";
import { BlogBrowser } from "@/features/blog/components/blog-browser";
import { proposedRoutes } from "@/config/routes";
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

export function BlogIndexTemplate({
  page,
  posts,
  categories
}: Props) {
  const heading = page.heading?.trim() || page.title?.trim() || "Blog";
  const closingCta = page.cta ?? {
    label: "Get a Quote",
    href: proposedRoutes.contact,
    style: "primary" as const,
  };

  return (
    <main>
<PageHero
        eyebrow={page.eyebrow}
        heading={heading}
        introduction={page.introduction}
        breadcrumbs={[
          { label: "Home", href: proposedRoutes.home },
          { label: heading },
        ]}
      />

      <section className="py-16 sm:py-20">
        <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
          <BlogBrowser posts={posts} categories={categories} />
        </div>
      </section>

      <section className="border-t border-subtle-border bg-pale-blue text-navy-text">
        <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 py-16 sm:py-20 lg:px-10">
          <SectionHeading
            heading="Planning an event?"
            description="Share your brief with Mirori for tailored photo booth, photography or equipment options."
            tone="light"
          />
          <div className="mt-6">
            <ButtonLink cta={closingCta} tone="onLight" />
          </div>
        </div>
      </section>
    </main>
  );
}