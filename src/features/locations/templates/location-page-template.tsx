import Link from "next/link";

import { ServiceCard } from "@/components/cards/service-card";
import { PageHero } from "@/components/content/page-hero";
import { RichTextBlocks } from "@/components/content/rich-text-blocks";
import { CmsImage } from "@/components/media/cms-image";
import { SectionHeading } from "@/components/sections/section-heading";
import { ButtonLink } from "@/components/ui/button-link";
import { FaqAccordion } from "@/features/faq/components/faq-accordion";
import { proposedRoutes } from "@/config/routes";
import type { LocationPageContent } from "@/types/content";

type Props = {
  location: LocationPageContent;
  usingFixtures?: boolean;
};

export function LocationPageTemplate({ location, usingFixtures = false }: Props) {
  const services = location.relevantServices ?? [];
  const faqs = location.faqs ?? [];
  const gallery = location.galleryItems ?? [];
  const cta = location.cta ?? {
    label: "Enquire",
    href: proposedRoutes.contact,
    style: "primary" as const,
  };

  return (
    <main>
      {usingFixtures ? (
        <div className="bg-gold-500/15 px-4 py-2 text-center text-xs tracking-wide text-navy-900 uppercase">
          Development fixtures active — not production location copy
        </div>
      ) : null}

      <PageHero
        eyebrow={location.eyebrow}
        heading={location.title}
        introduction={location.introduction || location.summary}
        heroMedia={location.heroMedia}
        primaryCta={cta}
        breadcrumbs={[
          { label: "Home", href: proposedRoutes.home },
          { label: "Locations", href: proposedRoutes.locations.london },
          { label: location.title },
        ]}
      />

      {location.body ? (
        <section className="py-16 sm:py-20">
          <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
            <RichTextBlocks value={location.body} paragraphClassName="text-navy-900/90" />
          </div>
        </section>
      ) : null}

      {services.length > 0 ? (
        <section className="bg-ivory-100 py-16 sm:py-20">
          <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
            <SectionHeading
              heading="Experiences in this area"
              description="Enquiry-led services Mirori supports for celebrations here."
            />
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {services.map((service) => (
                <li key={service._id}>
                  <ServiceCard service={service} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {gallery.length > 0 ? (
        <section className="py-16 sm:py-20">
          <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
            <SectionHeading
              heading="Celebration atmosphere"
              cta={{
                label: "View gallery",
                href: proposedRoutes.gallery,
                style: "text",
              }}
            />
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {gallery.map((item) => (
                <li key={item._id}>
                  <Link
                    href={proposedRoutes.gallery}
                    className="relative block overflow-hidden rounded-[1rem] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500"
                  >
                    {item.media ? (
                      <CmsImage
                        media={item.media}
                        fill
                        className="aspect-[4/3] w-full"
                        sizes="33vw"
                      />
                    ) : null}
                    <span className="sr-only">{item.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {faqs.length > 0 ? (
        <section className="bg-ivory-100 py-16 sm:py-20">
          <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 lg:px-10">
            <SectionHeading heading="Questions for this area" />
            <div className="mt-8">
              <FaqAccordion faqs={faqs} />
            </div>
          </div>
        </section>
      ) : null}

      <section className="bg-navy-900 text-ivory-50">
        <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 py-16 sm:py-20 lg:px-10">
          <SectionHeading
            heading={`Plan your ${location.title} event`}
            description="Share your date, venue and preferred experience."
            tone="dark"
          />
          <div className="mt-6">
            <ButtonLink cta={cta} />
          </div>
        </div>
      </section>
    </main>
  );
}