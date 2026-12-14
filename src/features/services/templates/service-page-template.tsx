import { ServiceBenefits } from "@/features/services/sections/service-benefits";
import { ServiceEnquiryCta } from "@/features/services/sections/service-enquiry-cta";
import { ServiceEquipment } from "@/features/services/sections/service-equipment";
import { ServiceFaqs } from "@/features/services/sections/service-faqs";
import { ServiceFeatures } from "@/features/services/sections/service-features";
import { ServiceGallery } from "@/features/services/sections/service-gallery";
import { ServiceHero } from "@/features/services/sections/service-hero";
import { ServiceHowItWorks } from "@/features/services/sections/service-how-it-works";
import { ServiceIntro } from "@/features/services/sections/service-intro";
import { ServicePricing } from "@/features/services/sections/service-pricing";
import { ServiceRelated } from "@/features/services/sections/service-related";
import { ServiceTestimonials } from "@/features/services/sections/service-testimonials";
import { buildServiceJsonLd } from "@/features/services/lib/service-json-ld";
import type { ServiceCardContent, ServiceDetailContent } from "@/types/content";

type Props = {
  service: ServiceDetailContent;
  relatedServices: ServiceCardContent[];
  usingFixtures?: boolean;
};

/**
 * Reusable CMS-driven service page composition.
 * Sections render only when content exists — no invented business data.
 */
export function ServicePageTemplate({
  service,
  relatedServices,
  usingFixtures = false,
}: Props) {
  const jsonLd = buildServiceJsonLd(service);
  const features = service.features ?? [];
  const benefits = service.benefits ?? [];
  const eventTypes = service.eventTypes ?? [];
  const steps = service.howItWorks ?? [];
  const gallery = service.gallery ?? [];
  const faqs = service.faqs ?? [];
  const testimonials = service.testimonials ?? [];
  const equipment = service.relatedEquipment ?? [];
  const isEquipmentFocused = service.slug === "event-equipment-supplies";

  return (
    <main>
      {usingFixtures ? (
        <div className="bg-gold-500/15 px-4 py-2 text-center text-xs tracking-wide text-navy-900 uppercase">
          Development fixtures active — not production Sanity content
        </div>
      ) : null}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <ServiceHero service={service} />
      <ServiceIntro service={service} />
      <ServiceFeatures items={features} />
      <ServiceBenefits items={benefits} />
      {eventTypes.length > 0 ? (
        <ServiceFeatures
          heading="Event suitability"
          description="Contexts where this experience is commonly requested."
          items={eventTypes}
          tone="light"
        />
      ) : null}
      <ServiceGallery items={gallery} />
      <ServiceHowItWorks steps={steps} />
      <ServicePricing
        pricing={service.pricing}
        startingPriceLabel={service.startingPriceLabel}
        slug={service.slug}
        cta={service.cta}
      />
      {isEquipmentFocused ? <ServiceEquipment items={equipment} /> : null}
      {!isEquipmentFocused && equipment.length > 0 ? (
        <ServiceEquipment items={equipment} />
      ) : null}
      <ServiceTestimonials testimonials={testimonials} />
      <ServiceFaqs faqs={faqs} />
      <ServiceRelated services={relatedServices} />
      <ServiceEnquiryCta service={service} />
    </main>
  );
}
