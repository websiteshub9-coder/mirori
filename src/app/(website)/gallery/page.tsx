import type { Metadata } from "next";

import { GalleryBrowser } from "@/features/gallery/sections/gallery-browser";
import { GalleryHero } from "@/features/gallery/sections/gallery-hero";
import {
  buildGalleryBreadcrumbJsonLd,
  buildGalleryCollectionJsonLd,
} from "@/features/gallery/lib/gallery-json-ld";
import { loadGalleryPageData } from "@/features/gallery/load-gallery";
import { proposedRoutes } from "@/config/routes";
import { buildMetadataFromSeo } from "@/lib/seo/metadata";
import { resolveMediaRef } from "@/sanity/lib/media";

export async function generateMetadata(): Promise<Metadata> {
  const data = await loadGalleryPageData();
  const page = data.page;
  const path = page.seo?.canonicalPath?.trim() || proposedRoutes.gallery;
  const ogImage =
    page.seo?.ogImage?.publicUrl || resolveMediaRef(page.heroMedia)?.url || null;

  return buildMetadataFromSeo({
    seo: page.seo,
    fallbackTitle: page.heading?.trim() || "Gallery",
    fallbackDescription:
      page.introduction?.trim() ||
      "Explore Mirori's event gallery — photo booths, weddings and celebration atmospheres.",
    path,
    fallbackOgImageUrl: ogImage,
  });
}

export default async function GalleryPage() {
  const data = await loadGalleryPageData();
  const breadcrumbJsonLd = buildGalleryBreadcrumbJsonLd();
  const collectionJsonLd = buildGalleryCollectionJsonLd(data.page);

  return (
    <main>
      {data.usingFixtures ? (
        <div className="bg-gold-500/15 px-4 py-2 text-center text-xs tracking-wide text-navy-900 uppercase">
          Development fixtures active — illustrative gallery content, not live portfolio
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

      <GalleryHero page={data.page} />
      <GalleryBrowser items={data.items} categories={data.categories} />
    </main>
  );
}
