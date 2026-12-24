import { PageHero } from "@/components/content/page-hero";
import { CmsImage } from "@/components/media/cms-image";
import { JsonLd } from "@/components/seo/json-ld";
import { ButtonLink } from "@/components/ui/button-link";
import { proposedRoutes } from "@/config/routes";
import { enquiryHrefForService } from "@/features/services/lib/service-slugs";
import { buildBreadcrumbJsonLd } from "@/lib/seo/breadcrumb-json-ld";
import type { OfferContent } from "@/types/content";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function OffersPageTemplate({ offers }: { offers: OfferContent[] }) {
  return (
    <main>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: proposedRoutes.home },
          { name: "Offers", path: proposedRoutes.offers },
        ])}
      />
      <PageHero
        heading="Offers"
        introduction={
          offers.length
            ? "Current offers from Mirori. Send an enquiry and mention the one you would like."
            : "There are no offers at the moment. Send an enquiry and we will prepare a quote for your event."
        }
        primaryCta={
          offers.length ? null : { label: "Get a quote", href: proposedRoutes.contact, style: "primary" }
        }
      />
      {offers.length ? (
        <section className="bg-soft-white py-14 sm:py-16">
          <ul className="mx-auto grid w-full max-w-[var(--width-wide)] gap-8 px-6 md:grid-cols-2 lg:px-10">
            {offers.map((offer) => (
              <li
                key={offer._id}
                id={offer.slug}
                className="flex scroll-mt-28 flex-col overflow-hidden rounded-[1.25rem] bg-white shadow-[var(--shadow-soft)] ring-1 ring-navy-950/5"
              >
                {offer.image ? (
                  <CmsImage
                    media={offer.image}
                    fill
                    className="aspect-[3/2] w-full"
                    sizes="(max-width: 767px) calc(100vw - 3rem), 600px"
                  />
                ) : null}
                <div className="flex flex-1 flex-col p-6 sm:p-8">
                  <h2 className="font-heading text-2xl leading-tight font-medium text-navy-text">
                    {offer.title}
                  </h2>
                  {offer.endDate ? (
                    <p className="mt-2 font-sans text-sm font-semibold text-turquoise-deep">
                      Until{" "}
                      <time dateTime={offer.endDate}>{dateFormat.format(new Date(offer.endDate))}</time>
                    </p>
                  ) : null}
                  {offer.summary ? (
                    <p className="mt-4 font-sans text-base leading-relaxed whitespace-pre-line text-secondary-text">
                      {offer.summary}
                    </p>
                  ) : null}
                  {offer.terms ? (
                    <p className="mt-4 font-sans text-sm leading-relaxed whitespace-pre-line text-secondary-text">
                      <span className="font-semibold text-navy-text">Terms:</span> {offer.terms}
                    </p>
                  ) : null}
                  <div className="mt-auto pt-6">
                    <ButtonLink
                      cta={{
                        label: "Enquire",
                        href: offer.serviceSlug
                          ? enquiryHrefForService(offer.serviceSlug)
                          : proposedRoutes.contact,
                        style: "primary",
                      }}
                      tone="onLight"
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </main>
  );
}
