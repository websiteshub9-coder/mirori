import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { stegaClean } from "next-sanity";

import {
  listEquipmentSlugsForStaticParams,
  loadEquipmentDetailData,
} from "@/features/equipment/load-equipment";
import { EquipmentDetailTemplate } from "@/features/equipment/templates/equipment-detail-template";
import { equipmentPathFromSlug } from "@/lib/content/service-paths";
import { buildMetadataFromSeo } from "@/lib/seo/metadata";
import { resolveMediaRef } from "@/sanity/lib/media";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export const instant = false;

export async function generateStaticParams() {
  const slugs = await listEquipmentSlugsForStaticParams();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await loadEquipmentDetailData(slug);
  if (!data) {
    return buildMetadataFromSeo({
      fallbackTitle: "Equipment not found",
      fallbackDescription: "The requested Mirori equipment item could not be found.",
      path: equipmentPathFromSlug(slug),
      // Unknown slugs should not be indexed.
    });
  }

  const { item } = data;
  const path = stegaClean(item.seo?.canonicalPath)?.trim() || equipmentPathFromSlug(item.slug);
  const ogImage =
    item.seo?.ogImage?.publicUrl || resolveMediaRef(item.mainImage)?.url || null;

  return buildMetadataFromSeo({
    seo: item.seo,
    fallbackTitle: item.title,
    fallbackDescription:
      item.shortDescription?.trim() ||
      item.summary?.trim() ||
      `${item.title} from Mirori's equipment catalogue.`,
    path,
    fallbackOgImageUrl: ogImage,
  });
}

export default async function EquipmentDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const data = await loadEquipmentDetailData(slug);

  if (!data) {
    notFound();
  }

  return (
    <EquipmentDetailTemplate item={data.item} usingFixtures={data.usingFixtures} />
  );
}
