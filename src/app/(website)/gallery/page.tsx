import type { Metadata } from "next";

import { ClosingCtaBanner } from "@/components/sections/closing-cta-banner";
import { GalleryBrowser } from "@/features/gallery/sections/gallery-browser";
import { GalleryFeatured } from "@/features/gallery/sections/gallery-featured";
import { GalleryHero } from "@/features/gallery/sections/gallery-hero";
import { GalleryIntro } from "@/features/gallery/sections/gallery-intro";
import {
  buildGalleryBreadcrumbJsonLd,
  buildGalleryCollectionJsonLd,
} from "@/features/gallery/lib/gallery-json-ld";
import {
  GALLERY_COLLECTION_ANCHOR_ID,
  resolveCollectionCopy,
  resolveGalleryClosing,
} from "@/features/gallery/lib/gallery-page";
import { loadGalleryPageData } from "@/features/gallery/load-gallery";
import { proposedRoutes } from "@/config/routes";
import { buildMetadataFromSeo } from "@/lib/seo/metadata";
import { resolveMediaRef } from "@/sanity/lib/media";

export const instant = false;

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
  const copy = resolveCollectionCopy(data.page);
  const closing = resolveGalleryClosing(data.page);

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

      <GalleryHero page={data.page} />
      <GalleryIntro page={data.page} />
      {data.featured ? (
        <GalleryFeatured
          eyebrow={data.featured.eyebrow}
          heading={data.featured.heading}
          description={data.featured.description}
          cta={data.featured.cta}
          items={data.featured.items}
        />
      ) : null}
      <GalleryBrowser
        items={data.items}
        categories={data.categories}
        copy={copy}
        anchorId={GALLERY_COLLECTION_ANCHOR_ID}
      />
      {closing ? (
        <ClosingCtaBanner
          idPrefix="gallery"
          heading={closing.heading}
          description={closing.description}
          cta={closing.cta}
        />
      ) : null}
    </main>
  );
}
