import type { Metadata } from "next";
import { stegaClean } from "next-sanity";

import { ClosingCtaBanner } from "@/components/sections/closing-cta-banner";
import { CatalogueBrowser } from "@/features/equipment/sections/catalogue-browser";
import { CatalogueHero } from "@/features/equipment/sections/catalogue-hero";
import {
  EQUIPMENT_CATALOGUE_ANCHOR_ID,
  resolveCatalogueClosing,
  resolveCatalogueCopy,
  resolveCatalogueHighlights,
} from "@/features/equipment/lib/catalogue-page";
import { loadEquipmentCatalogueData } from "@/features/equipment/load-equipment";
import { ExperienceBenefitsStrip } from "@/features/services/sections/experience/experience-benefits-strip";
import { proposedRoutes } from "@/config/routes";
import { getSiteUrl, siteConfig } from "@/config/site";
import { cleanText } from "@/lib/content/cta";
import { buildMetadataFromSeo } from "@/lib/seo/metadata";
import { resolveMediaRef } from "@/sanity/lib/media";

export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const data = await loadEquipmentCatalogueData();
  const page = data.page;
  const path = stegaClean(page.seo?.canonicalPath)?.trim() || proposedRoutes.equipment;
  const ogImage =
    page.seo?.ogImage?.publicUrl || resolveMediaRef(page.heroMedia)?.url || null;

  return buildMetadataFromSeo({
    seo: page.seo,
    fallbackTitle: page.heading?.trim() || "Equipment & Supplies",
    fallbackDescription:
      page.introduction?.trim() ||
      "Browse Mirori's enquiry-led equipment and supplies catalogue.",
    path,
    fallbackOgImageUrl: ogImage,
  });
}

export default async function EquipmentCataloguePage() {
  const data = await loadEquipmentCatalogueData();
  const highlights = resolveCatalogueHighlights(data.page);
  const closing = resolveCatalogueClosing(data.page);
  const siteUrl = getSiteUrl();

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: new URL("/", siteUrl).toString() },
      {
        "@type": "ListItem",
        position: 2,
        name: "Equipment",
        item: new URL(proposedRoutes.equipment, siteUrl).toString(),
      },
    ],
  };

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: cleanText(stegaClean(data.page.heading)) ?? "Equipment & Supplies",
    description: cleanText(stegaClean(data.page.introduction)) ?? undefined,
    url: new URL(proposedRoutes.equipment, siteUrl).toString(),
    isPartOf: { "@type": "WebSite", name: siteConfig.name, url: siteUrl },
  };

  return (
    <main className="bg-soft-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />

      <CatalogueHero page={data.page} />
      {highlights ? <ExperienceBenefitsStrip heading={highlights.heading} items={highlights.items} /> : null}
      <CatalogueBrowser
        items={data.items}
        categories={data.categories}
        copy={resolveCatalogueCopy(data.page)}
        anchorId={EQUIPMENT_CATALOGUE_ANCHOR_ID}
      />
      {closing ? (
        <ClosingCtaBanner
          idPrefix="equipment"
          heading={closing.heading}
          description={closing.description}
          cta={closing.cta}
        />
      ) : null}
    </main>
  );
}
