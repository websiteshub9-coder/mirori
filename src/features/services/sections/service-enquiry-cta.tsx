import { ButtonLink } from "@/components/ui/button-link";
import { enquiryHrefForService } from "@/features/services/lib/service-slugs";
import type { CtaContent, ServiceDetailContent } from "@/types/content";

type Props = {
  service: ServiceDetailContent;
};

export function ServiceEnquiryCta({ service }: Props) {
  const heading =
    service.enquiryHeading?.trim() || `Ready to enquire about ${service.title}?`;
  const description =
    service.enquiryDescription?.trim() ||
    "Share your event details and Mirori will respond with tailored options.";
  const cta: CtaContent = service.cta ?? {
    label: "Get a Quote",
    href: enquiryHrefForService(service.slug),
    style: "primary",
  };

  return (
    <section className="border-t border-subtle-border bg-pale-blue text-navy-text">
      <div className="mx-auto w-full max-w-[var(--width-wide)] px-6 py-14 sm:py-16 lg:px-10">
        <div className="max-w-2xl">
          <h2 className="font-heading text-3xl leading-tight font-medium text-navy-text sm:text-4xl lg:text-5xl">
            {heading}
          </h2>
          <p className="mt-4 font-sans text-base leading-relaxed text-secondary-text sm:text-lg">
            {description}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink cta={cta} tone="onLight" />
            {service.secondaryCta ? (
              <ButtonLink
                cta={{
                  ...service.secondaryCta,
                  style: service.secondaryCta.style ?? "secondary",
                }}
                tone="onLight"
              />
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
