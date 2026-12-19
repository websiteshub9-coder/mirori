import {
  resolveExperienceGallery,
  resolveGalleryCta,
} from "@/features/services/lib/experience-page";
import {
  buildServiceBreadcrumbJsonLd,
  buildServiceJsonLd,
} from "@/features/services/lib/service-json-ld";
import { ExperienceBenefitsStrip } from "@/features/services/sections/experience/experience-benefits-strip";
import { ExperienceClosingCta } from "@/features/services/sections/experience/experience-closing-cta";
import { ExperienceEquipment } from "@/features/services/sections/experience/experience-equipment";
import { ExperienceGallery } from "@/features/services/sections/experience/experience-gallery";
import { ExperienceHero } from "@/features/services/sections/experience/experience-hero";
import { ExperienceIntro } from "@/features/services/sections/experience/experience-intro";
import { ExperienceRelated } from "@/features/services/sections/experience/experience-related";
import { ExperienceSteps } from "@/features/services/sections/experience/experience-steps";
import type { ServiceDetailContent } from "@/types/content";

type Props = {
  service: ServiceDetailContent;
};

/**
 * Editorial service layout, opted into per service via `pageLayout: "experience"`.
 * Every section is CMS-driven and omitted when its content is empty.
 */
export function ServiceExperienceTemplate({ service }: Props) {
  const jsonLd = [buildServiceJsonLd(service), buildServiceBreadcrumbJsonLd(service)];
  const gallery = resolveExperienceGallery(service);

  return (
    <main className="bg-soft-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ExperienceHero service={service} />
      <ExperienceBenefitsStrip heading={service.benefitsHeading} items={service.benefits ?? []} />
      <ExperienceIntro service={service} />
      <ExperienceEquipment service={service} />
      <ExperienceSteps heading={service.howItWorksHeading} steps={service.howItWorks ?? []} />
      <ExperienceGallery
        heading={service.galleryHeading?.trim() || "See it in motion"}
        description={service.galleryDescription?.trim() || null}
        items={gallery}
        cta={resolveGalleryCta(service)}
      />
      <ExperienceRelated service={service} />
      <ExperienceClosingCta service={service} />
    </main>
  );
}
