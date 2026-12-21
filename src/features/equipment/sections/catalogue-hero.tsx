import { EditorialPageHero } from "@/components/hero/editorial-page-hero";
import { proposedRoutes } from "@/config/routes";
import { resolveCatalogueHero } from "@/features/equipment/lib/catalogue-page";
import type { EquipmentCataloguePageContent } from "@/types/content";

type Props = {
  page: EquipmentCataloguePageContent;
};

export function CatalogueHero({ page }: Props) {
  const hero = resolveCatalogueHero(page);

  return (
    <EditorialPageHero
      idPrefix="equipment"
      breadcrumbs={[{ label: "Home", href: proposedRoutes.home }, { label: "Equipment" }]}
      eyebrow={hero.eyebrow}
      heading={hero.heading}
      headingAccent={hero.headingAccent}
      description={hero.description}
      primaryCta={hero.primaryCta}
      secondaryCta={hero.secondaryCta}
      media={hero.media}
    />
  );
}
