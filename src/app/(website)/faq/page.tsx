import type { Metadata } from "next";

import { FaqPageTemplate } from "@/features/faq/templates/faq-page-template";
import { loadFaqPageData } from "@/features/faq/load-faq";
import { proposedRoutes } from "@/config/routes";
import { buildMetadataFromSeo } from "@/lib/seo/metadata";

export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const data = await loadFaqPageData();
  const page = data.page;
  const path = page.seo?.canonicalPath?.trim() || proposedRoutes.faq;

  return buildMetadataFromSeo({
    seo: page.seo,
    fallbackTitle: page.heading?.trim() || page.title?.trim() || "FAQ",
    fallbackDescription:
      page.introduction?.trim() ||
      "Frequently asked questions about Mirori event experiences and bookings.",
    path,
  });
}

export default async function FaqPage() {
  const data = await loadFaqPageData();
  return (
    <FaqPageTemplate
      page={data.page}
      faqs={data.faqs}
      usingFixtures={data.usingFixtures}
    />
  );
}