import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { hasDedicatedLegalPage, legalPathFromSlug } from "@/features/legal/legal-paths";
import { listLegalSlugs, loadLegalPageData } from "@/features/legal/load-legal";
import { LegalPageTemplate } from "@/features/legal/templates/legal-page-template";
import { buildSiteMetadata } from "@/lib/seo/site-metadata";

type PageProps = { params: Promise<{ slug: string }> };

export const instant = false;

export async function generateStaticParams() {
  const slugs = await listLegalSlugs();
  // Next.js needs at least one entry. This one has no document, so it answers 404.
  return (slugs.length > 0 ? slugs : ["__pending__"]).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await loadLegalPageData(slug);
  return buildSiteMetadata({
    seo: data?.page.seo,
    fallbackTitle: data?.page.title ?? "Page not found",
    fallbackDescription: data?.page.introduction?.trim() || "Mirori website policy.",
    path: legalPathFromSlug(slug),
  });
}

/** Any further policy the client publishes in Sanity, e.g. terms and conditions. */
export default async function LegalPage({ params }: PageProps) {
  const { slug } = await params;
  // next.config.ts redirects these two; this only guards against showing one twice.
  if (hasDedicatedLegalPage(slug)) notFound();
  const data = await loadLegalPageData(slug);
  if (!data) notFound();
  return <LegalPageTemplate page={data.page} usingFixtures={data.usingFixtures} />;
}
