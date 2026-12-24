import Link from "next/link";
import { stegaClean } from "next-sanity";

import { PortableTextBody } from "@/components/content/portable-text-body";
import { HeroBreadcrumbs } from "@/components/hero/editorial-page-hero";
import { Reveal } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button-link";
import { EquipmentGallery } from "@/features/equipment/components/equipment-gallery";
import { EquipmentSpecifications } from "@/features/equipment/components/equipment-specifications";
import { RelatedEquipment } from "@/features/equipment/components/related-equipment";
import { equipmentPriceDisplay } from "@/features/equipment/lib/catalogue-filters";
import { equipmentCategoryLabel } from "@/features/equipment/lib/category-label";
import { enquiryHrefForEquipment } from "@/features/equipment/lib/enquiry";
import {
  buildEquipmentBreadcrumbJsonLd,
  buildEquipmentJsonLd,
} from "@/features/equipment/lib/equipment-json-ld";
import { ExperienceIcon } from "@/features/services/sections/experience/experience-icon";
import { proposedRoutes } from "@/config/routes";
import { portableTextToParagraphs } from "@/lib/content/portable-text";
import { servicePathFromSlug } from "@/lib/content/service-paths";
import type { EquipmentDetailContent } from "@/types/content";

type Props = {
  item: EquipmentDetailContent;
  usingFixtures?: boolean;
};

const SECTION_HEADING = "font-heading text-2xl leading-tight font-medium text-navy-text sm:text-3xl";

const PRICE_ON_REQUEST = "Price on request";

/**
 * Informational equipment detail page with enquiry CTA.
 * Not a transactional product page — no cart, checkout or payments.
 */
export function EquipmentDetailTemplate({ item }: Props) {
  const category = equipmentCategoryLabel(item);
  const intro = item.shortDescription?.trim() || item.summary?.trim() || "";
  const hasOverview = portableTextToParagraphs(item.description).length > 0;
  const features = (item.features ?? []).filter((feature) => feature?.title?.trim());
  const specifications = (item.specifications ?? []).filter((spec) => spec?.label?.trim() && spec.value?.trim());
  const accessories = (item.includedAccessories ?? []).filter((entry) => entry?.trim());
  const suitability = (item.eventSuitability ?? []).filter((entry) => entry?.title?.trim());
  const relatedServices = (item.relatedServices ?? []).filter((service) => service?.slug);
  const usageNotes = item.usageNotes?.trim() || "";
  const enquiryLabel = item.enquiryCtaLabel?.trim() || "Enquire about this item";
  const enquiryHref = enquiryHrefForEquipment(item.slug);
  const price = equipmentPriceDisplay(item) ?? PRICE_ON_REQUEST;
  const priceOnRequest = stegaClean(price) === PRICE_ON_REQUEST;
  const pricingNote = item.pricing?.pricingExplanation?.trim() || "";
  const productJsonLd = stegaClean(buildEquipmentJsonLd(item));
  const breadcrumbJsonLd = stegaClean(buildEquipmentBreadcrumbJsonLd(item));
  const hasBody = hasOverview || features.length > 0 || suitability.length > 0 || usageNotes || relatedServices.length > 0;

  return (
    <main className="bg-soft-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <section className="relative overflow-hidden bg-soft-white text-navy-text">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-hero-glow" />
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 -right-40 h-[28rem] w-[28rem] rounded-full bg-turquoise/10 blur-3xl"
        />

        <div className="relative mx-auto w-full max-w-[var(--width-wide)] px-6 pt-6 lg:px-10">
          <HeroBreadcrumbs
            items={[
              { label: "Home", href: proposedRoutes.home },
              { label: "Equipment", href: proposedRoutes.equipment },
              { label: item.title },
            ]}
          />
        </div>

        <div className="relative mx-auto grid w-full max-w-[var(--width-wide)] gap-10 px-6 pt-8 pb-16 sm:pb-20 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center lg:gap-16 lg:px-10 lg:pt-10 lg:pb-24">
          <div className="mirori-editorial-hero-media">
            <EquipmentGallery
              mainImage={item.mainImage}
              additionalImages={item.additionalImages}
              title={item.title}
            />
          </div>

          <div className="mirori-page-enter max-w-xl">
            {category ? (
              <p className="flex items-center gap-4 font-sans text-[0.7rem] font-semibold tracking-[0.24em] text-navy-text uppercase">
                {category}
                <span aria-hidden className="h-px w-12 bg-cta-gradient" />
              </p>
            ) : null}
            <h1 className="mt-4 font-heading text-[2.3rem] leading-[1.08] font-medium tracking-tight text-navy-text sm:text-5xl lg:text-[clamp(2.6rem,3.8vw,3.4rem)]">
              {item.title}
            </h1>
            {intro ? (
              <p className="mt-5 font-sans text-base leading-relaxed text-secondary-text sm:text-lg">{intro}</p>
            ) : null}

            <div className="mt-7 rounded-[1.25rem] border border-subtle-border bg-white/80 px-5 py-4 shadow-[var(--shadow-soft)]">
              <p className="font-sans text-[0.7rem] font-semibold tracking-[0.2em] text-secondary-text uppercase">
                Pricing
              </p>
              <p
                className={
                  priceOnRequest
                    ? "mt-1 font-serif text-xl text-navy-text"
                    : "mt-1 font-serif text-2xl font-medium text-neon"
                }
              >
                {price}
              </p>
              {pricingNote ? (
                <p className="mt-1.5 font-sans text-sm leading-relaxed text-secondary-text">{pricingNote}</p>
              ) : null}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <ButtonLink
                cta={{ label: enquiryLabel, href: enquiryHref, style: "primary" }}
                tone="onLight"
                className="mirori-velvet-cta min-h-12 px-7"
              />
              <Link
                href={proposedRoutes.equipment}
                className="inline-flex min-h-12 items-center border-b-2 border-turquoise/60 py-2 font-sans text-sm font-semibold tracking-wide text-navy-text transition-colors duration-[var(--motion-fast)] hover:border-neon hover:text-neon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neon"
              >
                Back to catalogue
              </Link>
            </div>
            <p className="mt-6 font-sans text-sm leading-relaxed text-secondary-text">
              Enquiry-led catalogue. Mirori confirms availability, sourcing and pricing with you directly.
            </p>
          </div>
        </div>
      </section>

      <section aria-label={`${item.title} details`} className="border-t border-subtle-border/70 bg-white py-14 sm:py-16 lg:py-20">
        <div
          className={
            hasBody
              ? "mx-auto grid w-full max-w-[var(--width-wide)] gap-12 px-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16 lg:px-10 xl:grid-cols-[minmax(0,1fr)_24rem]"
              : "mx-auto w-full max-w-2xl px-6 lg:px-10"
          }
        >
          {hasBody ? (
            <div className="min-w-0 space-y-14">
              {hasOverview ? (
                <Reveal as="div">
                  <h2 className={SECTION_HEADING}>Overview</h2>
                  <PortableTextBody value={item.description} className="mt-5 max-w-2xl" />
                </Reveal>
              ) : null}

              {features.length > 0 ? (
                <Reveal as="div">
                  <h2 className={SECTION_HEADING}>Key features</h2>
                  <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                    {features.map((feature, index) => (
                      <li
                        key={`${feature.title}-${index}`}
                        className="flex gap-4 rounded-[1.25rem] border border-subtle-border bg-soft-white p-5"
                      >
                        <span
                          aria-hidden
                          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-neon shadow-[var(--shadow-soft)] ring-1 ring-subtle-border"
                        >
                          <ExperienceIcon iconKey={feature.iconKey ?? "sparkle"} className="h-5 w-5" />
                        </span>
                        <div>
                          <h3 className="font-heading text-lg leading-snug text-navy-text">{feature.title}</h3>
                          {feature.description ? (
                            <p className="mt-1.5 font-sans text-sm leading-relaxed text-secondary-text">
                              {feature.description}
                            </p>
                          ) : null}
                        </div>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              ) : null}

              {suitability.length > 0 ? (
                <Reveal as="div">
                  <h2 className={SECTION_HEADING}>Event suitability</h2>
                  <ul className="mt-6 grid gap-5 sm:grid-cols-2">
                    {suitability.map((entry, index) => (
                      <li key={`${entry.title}-${index}`} className="border-l-2 border-turquoise pl-4">
                        <h3 className="font-sans text-base font-semibold text-navy-text">{entry.title}</h3>
                        {entry.description ? (
                          <p className="mt-1 font-sans text-sm leading-relaxed text-secondary-text">
                            {entry.description}
                          </p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              ) : null}

              {usageNotes ? (
                <Reveal as="div" className="rounded-[1.25rem] bg-pale-blue px-6 py-6 sm:px-8">
                  <h2 className="flex items-center gap-3 font-heading text-xl text-navy-text sm:text-2xl">
                    <span aria-hidden className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-neon">
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="9" />
                        <path d="M12 11v5M12 7.5v.01" strokeLinecap="round" />
                      </svg>
                    </span>
                    Usage notes
                  </h2>
                  <p className="mt-3 font-sans text-base leading-relaxed whitespace-pre-line text-secondary-text">
                    {usageNotes}
                  </p>
                </Reveal>
              ) : null}

              {relatedServices.length > 0 ? (
                <Reveal as="div">
                  <h2 className={SECTION_HEADING}>Pairs well with</h2>
                  <ul className="mt-5 flex flex-wrap gap-3">
                    {relatedServices.map((service) => (
                      <li key={service._id}>
                        <Link
                          href={servicePathFromSlug(stegaClean(service.slug))}
                          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-subtle-border bg-white px-5 font-sans text-sm font-semibold text-navy-text transition-colors duration-[var(--motion-fast)] hover:border-neon hover:text-neon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon"
                        >
                          {service.homepageTitle?.trim() || service.title}
                          <span aria-hidden>→</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              ) : null}
            </div>
          ) : null}

          <aside aria-label="Item summary" className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <EquipmentSpecifications items={specifications} />

            {accessories.length > 0 ? (
              <div className="rounded-[1.25rem] border border-subtle-border bg-soft-white p-6">
                <h2 className="font-heading text-xl text-navy-text">Included accessories</h2>
                <ul className="mt-4 space-y-2.5">
                  {accessories.map((accessory, index) => (
                    <li key={`${accessory}-${index}`} className="flex gap-3 font-sans text-sm leading-relaxed text-secondary-text">
                      <svg viewBox="0 0 24 24" aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-turquoise" fill="none" stroke="currentColor" strokeWidth="2.4">
                        <path d="m5 12.5 4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      {accessory}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="relative overflow-hidden rounded-[1.25rem] bg-navy-900 p-6 text-white shadow-[var(--shadow-elevated)]">
              <div aria-hidden className="pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full bg-turquoise/20 blur-2xl" />
              <h2 className="relative font-heading text-2xl leading-tight">Interested in this item?</h2>
              <p className="relative mt-3 font-sans text-sm leading-relaxed text-white/75">
                Contact Mirori to discuss availability, sourcing and pricing. This catalogue is enquiry-led, with no
                online checkout.
              </p>
              <p className="relative mt-4 font-sans text-sm text-white/85">
                <span className="text-white/60">Pricing: </span>
                {price}
              </p>
              <ButtonLink
                cta={{ label: enquiryLabel, href: enquiryHref, style: "primary" }}
                tone="onDark"
                className="relative mt-5 min-h-12 w-full"
              />
            </div>
          </aside>
        </div>
      </section>

      <RelatedEquipment items={item.relatedEquipment ?? []} currentSlug={item.slug} />
    </main>
  );
}
