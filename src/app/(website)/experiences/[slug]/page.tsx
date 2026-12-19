import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { servicePathFromSlug } from "@/lib/content/service-paths";
import { buildMetadataFromSeo } from "@/lib/seo/metadata";
import { resolveMediaRef } from "@/sanity/lib/media";
import {
  listServiceSlugsForStaticParams,
  loadServicePageData,
} from "@/features/services/load-service";
import { isExperienceLayout } from "@/features/services/lib/experience-page";
import { ServiceExperienceTemplate } from "@/features/services/templates/service-experience-template";
import { ServicePageTemplate } from "@/features/services/templates/service-page-template";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export const instant = false;

export async function generateStaticParams() {
  const slugs = await listServiceSlugsForStaticParams();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await loadServicePageData(slug);
  if (!data) {
    return buildMetadataFromSeo({
      fallbackTitle: "Experience not found",
      fallbackDescription: "The requested Mirori experience could not be found.",
      path: servicePathFromSlug(slug),
    });
  }

  const { service } = data;
  const path = service.seo?.canonicalPath?.trim() || servicePathFromSlug(service.slug);
  const ogImage =
    service.seo?.ogImage?.publicUrl ||
    resolveMediaRef(service.heroMedia)?.url ||
    null;

  return buildMetadataFromSeo({
    seo: service.seo,
    fallbackTitle: service.heroHeading?.trim() || service.title,
    fallbackDescription:
      service.heroDescription?.trim() ||
      service.shortDescription?.trim() ||
      service.summary?.trim() ||
      `${service.title} from Mirori.`,
    path,
    fallbackOgImageUrl: ogImage,
  });
}

export default async function ExperienceServicePage({ params }: PageProps) {
  const { slug } = await params;
  const data = await loadServicePageData(slug);

  if (!data) {
    notFound();
  }

  if (isExperienceLayout(data.service)) {
    return <ServiceExperienceTemplate service={data.service} />;
  }

  return (
    <ServicePageTemplate
      service={data.service}
      relatedServices={data.relatedServices}
      usingFixtures={data.usingFixtures}
    />
  );
}
