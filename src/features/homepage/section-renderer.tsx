import type { ResolvedHomepageSection } from "@/features/homepage/resolve-section-data";
import { BrandIntroSectionView } from "@/features/homepage/sections/brand-intro-section";
import { CtaBannerSectionView } from "@/features/homepage/sections/cta-banner-section";
import { EnquirySectionView } from "@/features/homepage/sections/enquiry-section";
import { EventTypesSectionView } from "@/features/homepage/sections/event-types-section";
import { ExperienceOrbitSectionView } from "@/features/homepage/sections/experience-orbit-section";
import { FaqPreviewSectionView } from "@/features/homepage/sections/faq-preview-section";
import { FeaturedEquipmentSectionView } from "@/features/homepage/sections/featured-equipment-section";
import { FeaturedGallerySectionView } from "@/features/homepage/sections/featured-gallery-section";
import { HeroSectionView } from "@/features/homepage/sections/hero-section";
import { HowItWorksSectionView } from "@/features/homepage/sections/how-it-works-section";
import { RichTextSectionView } from "@/features/homepage/sections/rich-text-section";
import { ServicesOverviewSectionView } from "@/features/homepage/sections/services-overview-section";
import { TestimonialsSectionView } from "@/features/homepage/sections/testimonials-section";
import { WhyChooseSectionView } from "@/features/homepage/sections/why-choose-section";

export function HomepageSectionRenderer({
  sections,
}: {
  sections: ResolvedHomepageSection[];
}) {
  const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || null;

  const hasHero = sections.some((entry) => entry.type === "heroSection");

  return (
    <>
      {sections.map((entry) => {
        switch (entry.type) {
          case "servicesOverviewSection":
            return (
              <ServicesOverviewSectionView
                key={entry.section._key}
                section={entry.section}
                services={entry.services}
              />
            );
          case "brandIntroSection":
            return (
              <BrandIntroSectionView
                key={entry.section._key}
                section={entry.section}
                isPageHeading={!hasHero}
              />
            );
          case "experienceOrbitSection":
            return (
              <ExperienceOrbitSectionView key={entry.section._key} section={entry.section} />
            );
          case "heroSection":
            return <HeroSectionView key={entry.section._key} section={entry.section} />;
          case "featuredGallerySection":
            return (
              <FeaturedGallerySectionView
                key={entry.section._key}
                section={entry.section}
                items={entry.items}
              />
            );
          case "testimonialsSection":
            return (
              <TestimonialsSectionView
                key={entry.section._key}
                section={entry.section}
                testimonials={entry.testimonials}
              />
            );
          case "eventTypesSection":
            return (
              <EventTypesSectionView
                key={entry.section._key}
                section={entry.section}
                items={entry.items}
              />
            );
          case "howItWorksSection":
            return (
              <HowItWorksSectionView
                key={entry.section._key}
                section={entry.section}
                steps={entry.steps}
              />
            );
          case "whyChooseSection":
            return (
              <WhyChooseSectionView
                key={entry.section._key}
                section={entry.section}
                items={entry.items}
              />
            );
          case "featuredEquipmentSection":
            return (
              <FeaturedEquipmentSectionView
                key={entry.section._key}
                section={entry.section}
                items={entry.items}
              />
            );
          case "faqPreviewSection":
            return (
              <FaqPreviewSectionView
                key={entry.section._key}
                section={entry.section}
                faqs={entry.faqs}
              />
            );
          case "enquirySection":
            return (
              <EnquirySectionView
                key={entry.section._key}
                section={entry.section}
                services={entry.services}
                turnstileSiteKey={turnstileSiteKey}
              />
            );
          case "ctaBannerSection":
            return <CtaBannerSectionView key={entry.section._key} section={entry.section} />;
          case "richTextSection":
            return <RichTextSectionView key={entry.section._key} section={entry.section} />;
          default:
            return null;
        }
      })}
    </>
  );
}
