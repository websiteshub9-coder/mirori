import { EditorialPageHero } from "@/components/hero/editorial-page-hero";
import { proposedRoutes } from "@/config/routes";
import { resolveGalleryHero } from "@/features/gallery/lib/gallery-page";
import type { GalleryPageContent } from "@/types/content";

type Props = {
  page: GalleryPageContent;
};

export function GalleryHero({ page }: Props) {
  const hero = resolveGalleryHero(page);

  return (
    <EditorialPageHero
      idPrefix="gallery"
      breadcrumbs={[{ label: "Home", href: proposedRoutes.home }, { label: "Gallery" }]}
      eyebrow={hero.eyebrow}
      heading={hero.heading}
      headingAccent={hero.headingAccent}
      description={hero.description}
      primaryCta={hero.primaryCta}
      secondaryCta={hero.secondaryCta}
      media={hero.media}
      mobileMedia={hero.mobileMedia}
    />
  );
}
