import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/seo/json-ld";
import { LocationPageTemplate } from "@/features/locations/templates/location-page-template";
import { locationPathFromSlug } from "@/features/locations/lib/location-slugs";
import {
  listLocationSlugsForStaticParams,
  loadLocationPageData,
} from "@/features/locations/load-location";
import { buildBreadcrumbJsonLd } from "@/lib/seo/breadcrumb-json-ld";
import { buildSiteMetadata } from "@/lib/seo/site-metadata";
import { resolveMediaRef } from "@/sanity/lib/media";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export const instant = false;

export async function generateStaticParams() {
  const slugs = await listLocationSlugsForStaticParams();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await loadLocationPageData(slug);
  const path = locationPathFromSlug(slug);

  if (!data) {
    return buildSiteMetadata({
      fallbackTitle: "Location not found",
      fallbackDescription: "The requested Mirori location page could not be found.",
      path,
    });
  }

  const location = data.location;
  const ogImage =
    location.seo?.ogImage?.publicUrl || resolveMediaRef(location.heroMedia)?.url || null;

  return buildSiteMetadata({
    seo: location.seo,
    fallbackTitle: location.title,
    fallbackDescription:
      location.introduction?.trim() ||
      location.summary?.trim() ||
      `Mirori event experiences in ${location.title}.`,
    path: location.seo?.canonicalPath?.trim() || path,
    fallbackOgImageUrl: ogImage,
  });
}

export default async function LocationPage({ params }: PageProps) {
  const { slug } = await params;
  const data = await loadLocationPageData(slug);
  if (!data) notFound();

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: data.location.title, path: locationPathFromSlug(slug) },
        ])}
      />
      <LocationPageTemplate location={data.location} usingFixtures={data.usingFixtures} />
    </>
  );
}