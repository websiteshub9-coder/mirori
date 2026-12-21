import type { Metadata } from "next";
import { stegaClean } from "next-sanity";

import { AboutPageTemplate } from "@/features/about/templates/about-page-template";
import { loadAboutPageData } from "@/features/about/load-about";
import { proposedRoutes } from "@/config/routes";
import { buildMetadataFromSeo } from "@/lib/seo/metadata";
import { resolveMediaRef } from "@/sanity/lib/media";

export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const data = await loadAboutPageData();
  const page = data.page;
  const path = stegaClean(page.seo?.canonicalPath)?.trim() || proposedRoutes.about;
  const ogImage =
    page.seo?.ogImage?.publicUrl ||
    resolveMediaRef(page.heroMedia)?.url ||
    resolveMediaRef(page.storyMedia)?.url ||
    null;

  return buildMetadataFromSeo({
    seo: page.seo,
    fallbackTitle: page.heading?.trim() || page.title?.trim() || "About",
    fallbackDescription:
      page.intro?.trim() ||
      "Learn about Mirori — premium event experiences across London and the UK.",
    path,
    fallbackOgImageUrl: ogImage,
  });
}

export default async function AboutPage() {
  const data = await loadAboutPageData();
  return <AboutPageTemplate page={data.page} usingFixtures={data.usingFixtures} />;
}