import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { LegalPageTemplate } from "@/features/legal/templates/legal-page-template";
import { loadLegalPageData } from "@/features/legal/load-legal";
import { proposedRoutes } from "@/config/routes";
import { buildMetadataFromSeo } from "@/lib/seo/metadata";

export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const data = await loadLegalPageData("cookie-policy");
  if (!data) {
    return buildMetadataFromSeo({
      fallbackTitle: "Cookie Policy",
      fallbackDescription: "Mirori cookie policy.",
      path: proposedRoutes.cookies,
    });
  }

  const page = data.page;
  return buildMetadataFromSeo({
    seo: page.seo,
    fallbackTitle: page.title,
    fallbackDescription: page.seo?.metaDescription?.trim() || "Mirori cookie policy.",
    path: page.seo?.canonicalPath?.trim() || proposedRoutes.cookies,
  });
}

export default async function CookiePolicyPage() {
  const data = await loadLegalPageData("cookie-policy");
  if (!data) notFound();
  return <LegalPageTemplate page={data.page} usingFixtures={data.usingFixtures} />;
}