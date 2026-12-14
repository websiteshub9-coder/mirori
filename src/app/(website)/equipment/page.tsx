import type { Metadata } from "next";

import { CatalogueBrowser } from "@/features/equipment/sections/catalogue-browser";
import { CatalogueHero } from "@/features/equipment/sections/catalogue-hero";
import { loadEquipmentCatalogueData } from "@/features/equipment/load-equipment";
import { proposedRoutes } from "@/config/routes";
import { getSiteUrl, siteConfig } from "@/config/site";
import { buildMetadataFromSeo } from "@/lib/seo/metadata";
import { resolveMediaRef } from "@/sanity/lib/media";

export async function generateMetadata(): Promise<Metadata> {
  const data = await loadEquipmentCatalogueData();
  const page = data.page;
  const path = page.seo?.canonicalPath?.trim() || proposedRoutes.equipment;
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
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: new URL("/", getSiteUrl()).toString(),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Equipment",
        item: new URL(proposedRoutes.equipment, getSiteUrl()).toString(),
      },
    ],
  };

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: data.page.heading || "Equipment & Supplies",
    description: data.page.introduction || undefined,
    url: new URL(proposedRoutes.equipment, getSiteUrl()).toString(),
    isPartOf: {
      "@type": "WebSite",
      name: siteConfig.name,
      url: getSiteUrl(),
    },
  };

  return (
    <main>
      {data.usingFixtures ? (
        <div className="bg-gold-500/15 px-4 py-2 text-center text-xs tracking-wide text-navy-900 uppercase">
          Development fixtures active — illustrative catalogue content, not live inventory
        </div>
      ) : null}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />

      <CatalogueHero page={data.page} />
      <CatalogueBrowser items={data.items} categories={data.categories} />
    </main>
  );
}
