import Link from "next/link";

import { ButtonLink } from "@/components/ui/button-link";
import { EquipmentGallery } from "@/features/equipment/components/equipment-gallery";
import { EquipmentPrice } from "@/features/equipment/components/equipment-price";
import { EquipmentSpecifications } from "@/features/equipment/components/equipment-specifications";
import { RelatedEquipment } from "@/features/equipment/components/related-equipment";
import { equipmentCategoryLabel } from "@/features/equipment/lib/category-label";
import { enquiryHrefForEquipment } from "@/features/equipment/lib/enquiry";
import {
  buildEquipmentBreadcrumbJsonLd,
  buildEquipmentJsonLd,
} from "@/features/equipment/lib/equipment-json-ld";
import { proposedRoutes } from "@/config/routes";
import { portableTextToParagraphs } from "@/lib/content/portable-text";
import type { EquipmentDetailContent } from "@/types/content";

type Props = {
  item: EquipmentDetailContent;
  usingFixtures?: boolean;
};

/**
 * Informational equipment detail page with enquiry CTA.
 * Not a transactional product page — no cart, checkout or payments.
 */
export function EquipmentDetailTemplate({ item, usingFixtures = false }: Props) {
  const category = equipmentCategoryLabel(item);
  const intro = item.shortDescription?.trim() || item.summary?.trim() || "";
  const paragraphs = portableTextToParagraphs(item.description);
  const features = item.features ?? [];
  const specifications = item.specifications ?? [];
  const accessories = (item.includedAccessories ?? []).filter(Boolean);
  const suitability = item.eventSuitability ?? [];
  const related = item.relatedEquipment ?? [];
  const enquiryLabel = item.enquiryCtaLabel?.trim() || "Enquire about this item";
  const productJsonLd = buildEquipmentJsonLd(item);
  const breadcrumbJsonLd = buildEquipmentBreadcrumbJsonLd(item);

  return (
    <main>
      {usingFixtures ? (
        <div className="bg-gold-500/15 px-4 py-2 text-center text-xs tracking-wide text-navy-900 uppercase">
          Development fixtures active — illustrative catalogue content, not live inventory
        </div>
      ) : null}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <section className="relative overflow-hidden bg-navy-900 text-ivory-50">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(212,175,87,0.14),transparent_40%)]" />
        <div className="relative mx-auto w-full max-w-[var(--width-wide)] px-6 pt-6 lg:px-10">
          <nav aria-label="Breadcrumb" className="text-xs tracking-wide text-ivory-200">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link
                  href={proposedRoutes.home}
                  className="hover:text-gold-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-400"
                >
                  Home
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li>
                <Link
                  href={proposedRoutes.equipment}
                  className="hover:text-gold-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-400"
                >
                  Equipment
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li className="text-gold-400">{item.title}</li>
            </ol>
          </nav>
        </div>

        <div className="relative mx-auto grid w-full max-w-[var(--width-wide)] gap-10 px-6 py-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start lg:gap-14 lg:px-10 lg:py-16">
          <div className="max-w-xl">
            {category ? (
              <p className="text-xs font-semibold tracking-[0.22em] text-gold-400 uppercase">
                {category}
              </p>
            ) : null}
            <h1 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">
              {item.title}
            </h1>
            {intro ? (
              <p className="mt-5 text-base leading-relaxed text-ivory-200 sm:text-lg">
                {intro}
              </p>
            ) : null}
            <div className="mt-5">
              <EquipmentPrice item={item} className="text-gold-400" />
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink
                cta={{
                  label: enquiryLabel,
                  href: enquiryHrefForEquipment(item.slug),
                  style: "primary",
                }}
              />
              <ButtonLink
                cta={{
                  label: "Back to catalogue",
                  href: proposedRoutes.equipment,
                  style: "secondary",
                }}
              />
            </div>
          </div>

          <EquipmentGallery
            mainImage={item.mainImage}
            additionalImages={item.additionalImages}
            title={item.title}
          />
        </div>
      </section>

      <section className="bg-ivory-100 py-14 sm:py-16">
        <div className="mx-auto w-full max-w-[var(--width-content)] px-6 lg:px-10">
          {paragraphs.length > 0 ? (
            <div className="space-y-4">
              <h2 className="font-serif text-2xl text-navy-900 sm:text-3xl">Overview</h2>
              {paragraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 48)} className="text-base leading-relaxed text-muted">
                  {paragraph}
                </p>
              ))}
            </div>
          ) : null}

          {features.length > 0 ? (
            <div className="mt-12">
              <h2 className="font-serif text-2xl text-navy-900 sm:text-3xl">Key features</h2>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                {features.map((feature) => (
                  <li
                    key={feature.title}
                    className="rounded-[1rem] bg-white p-5 shadow-[var(--shadow-soft)] ring-1 ring-navy-950/5"
                  >
                    <h3 className="font-serif text-xl text-navy-900">{feature.title}</h3>
                    {feature.description ? (
                      <p className="mt-2 text-sm leading-relaxed text-muted">
                        {feature.description}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <EquipmentSpecifications items={specifications} />

          {accessories.length > 0 ? (
            <div className="py-10">
              <h2 className="font-serif text-2xl text-navy-900 sm:text-3xl">
                Included accessories
              </h2>
              <ul className="mt-6 list-disc space-y-2 pl-5 text-muted">
                {accessories.map((accessory) => (
                  <li key={accessory}>{accessory}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {item.usageNotes?.trim() ? (
            <div className="py-6">
              <h2 className="font-serif text-2xl text-navy-900 sm:text-3xl">Usage notes</h2>
              <p className="mt-4 text-base leading-relaxed text-muted">
                {item.usageNotes.trim()}
              </p>
            </div>
          ) : null}

          {suitability.length > 0 ? (
            <div className="py-10">
              <h2 className="font-serif text-2xl text-navy-900 sm:text-3xl">
                Event suitability
              </h2>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                {suitability.map((entry) => (
                  <li key={entry.title} className="border-l-2 border-gold-500 pl-4">
                    <h3 className="font-medium text-navy-900">{entry.title}</h3>
                    {entry.description ? (
                      <p className="mt-1 text-sm text-muted">{entry.description}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="mt-8 rounded-[1.25rem] bg-navy-900 px-6 py-8 text-ivory-50 sm:px-10">
            <h2 className="font-serif text-2xl sm:text-3xl">Interested in this item?</h2>
            <p className="mt-3 max-w-2xl text-ivory-200">
              Contact Mirori to discuss availability, sourcing and pricing. This catalogue is enquiry-led — there is no online checkout.
            </p>
            <div className="mt-6">
              <ButtonLink
                cta={{
                  label: enquiryLabel,
                  href: enquiryHrefForEquipment(item.slug),
                  style: "primary",
                }}
              />
            </div>
          </div>
        </div>
      </section>

      <RelatedEquipment items={related} currentSlug={item.slug} />
    </main>
  );
}
