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
  categories,
  usingFixtures = false,
}: Props) {
  const heading = page.heading?.trim() || page.title?.trim() || "Blog";
  const closingCta = page.cta ?? {
    label: "Get a Quote",
    href: proposedRoutes.contact,
    style: "primary" as const,
  };

  return (
    <main>
      {usingFixtures ? (
        <div className="bg-gold-500/15 px-4 py-2 text-center text-xs tracking-wide text-navy-900 uppercase">
          Development fixtures active — fixture articles marked in the grid
        </div>
      ) : null}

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

      <section className="bg-navy-900 text-ivory-50">
        <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 py-16 sm:py-20 lg:px-10">
          <SectionHeading
            heading="Planning an event?"
            description="Share your brief with Mirori for tailored photo booth, photography or equipment options."
            tone="dark"
          />
          <div className="mt-6">
            <ButtonLink cta={closingCta} />
          </div>
        </div>
      </section>
    </main>
  );
}