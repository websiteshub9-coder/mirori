import { ClosingCtaBanner } from "@/components/sections/closing-cta-banner";
import { resolveClosingCta } from "@/features/services/lib/experience-page";
import type { ServiceDetailContent } from "@/types/content";

type Props = {
  service: ServiceDetailContent;
};

export function ExperienceClosingCta({ service }: Props) {
  const closing = resolveClosingCta(service);

  return (
    <ClosingCtaBanner
      idPrefix="experience"
      heading={closing.heading}
      description={closing.description}
      cta={closing.cta}
    />
  );
}
