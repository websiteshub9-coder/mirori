import { PageHero } from "@/components/content/page-hero";
import { SectionHeading } from "@/components/sections/section-heading";
import { ButtonLink } from "@/components/ui/button-link";
import { TestimonialCard } from "@/features/reviews/components/testimonial-card";
import { proposedRoutes } from "@/config/routes";
import type { SimpleListingPageContent, TestimonialContent } from "@/types/content";

type Props = {
  page: SimpleListingPageContent;
  testimonials: TestimonialContent[];
  usingFixtures?: boolean;
};

export function ReviewsPageTemplate({
  page,
  testimonials,
}: Props) {
  const heading = page.heading?.trim() || page.title?.trim() || "Reviews";
  const featured = testimonials.find((item) => item.featured) ?? null;
  const gridItems = featured
    ? testimonials.filter((item) => item._id !== featured._id)
    : testimonials;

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
          {testimonials.length === 0 ? (
            <p className="text-base text-muted">
              Approved client testimonials will appear here once Mirori publishes them.
            </p>
          ) : (
            <>
              {featured ? (
                <div className="mb-12">
                  <TestimonialCard
                    testimonial={featured}
                    featured
                  />
                </div>
              ) : null}
              {gridItems.length > 0 ? (
                <ul className="grid gap-5 lg:grid-cols-2">
                  {gridItems.map((item) => (
                    <li key={item._id}>
                      <TestimonialCard testimonial={item} />
                    </li>
                  ))}
                </ul>
              ) : null}
            </>
          )}
        </div>
      </section>

      <section className="border-t border-subtle-border bg-pale-blue text-navy-text">
        <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 py-16 sm:py-20 lg:px-10">
          <SectionHeading
            heading="Planning your own celebration?"
            description="Tell Mirori about your event and receive a tailored quote."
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