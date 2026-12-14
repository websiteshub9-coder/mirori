import { PageHero } from "@/components/content/page-hero";
import { SectionHeading } from "@/components/sections/section-heading";
import { ButtonLink } from "@/components/ui/button-link";
import { FaqAccordion } from "@/features/faq/components/faq-accordion";
import { buildFaqPageJsonLd } from "@/features/faq/lib/faq-json-ld";
import { proposedRoutes } from "@/config/routes";
import type { FaqContent, SimpleListingPageContent } from "@/types/content";

type Props = {
  page: SimpleListingPageContent;
  faqs: FaqContent[];
  usingFixtures?: boolean;
};

export function FaqPageTemplate({ page, faqs }: Props) {
  const heading = page.heading?.trim() || page.title?.trim() || "FAQ";
  const jsonLd = buildFaqPageJsonLd(faqs);
  const closingCta = page.cta ?? {
    label: "Contact Mirori",
    href: proposedRoutes.contact,
    style: "primary" as const,
  };

  return (
    <main>
      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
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

      <section className="bg-pale-blue py-16 sm:py-20">
        <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
          <FaqAccordion faqs={faqs} />
        </div>
      </section>

      <section className="border-t border-subtle-border bg-pale-blue text-navy-text">
        <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 py-14 sm:py-16 lg:px-10">
          <SectionHeading
            heading="Need a bespoke answer?"
            description="Share your event details and Mirori will respond with tailored guidance."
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