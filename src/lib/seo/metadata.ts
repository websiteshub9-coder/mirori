import type { Metadata } from "next";

import { getSiteUrl, siteConfig } from "@/config/site";
import { isMiroriPreviewMode } from "@/lib/runtime/preview-mode";
import type { SeoContent } from "@/types/content";

type BuildMetadataInput = {
  title: string;
  description: string;
  path?: string;
  noIndex?: boolean;
  ogImageUrl?: string | null;
};

/**
 * Build Next.js metadata from explicit values and/or a Sanity `seo` object.
 */
export function buildPageMetadata({
  title,
  description,
  path = "/",
  noIndex = false,
  ogImageUrl,
}: BuildMetadataInput): Metadata {
  const siteUrl = getSiteUrl();
  const url = new URL(path, siteUrl).toString();
  const normalizedTitle = title.trim();
  const alreadyBranded =
    normalizedTitle === siteConfig.name ||
    normalizedTitle.startsWith(`${siteConfig.name} |`) ||
    normalizedTitle.endsWith(`| ${siteConfig.name}`);
  const fullTitle = alreadyBranded ? normalizedTitle : `${normalizedTitle} | ${siteConfig.name}`;
  const blockIndexing = noIndex || isMiroriPreviewMode();

  return {
    title: fullTitle,
    description,
    metadataBase: new URL(siteUrl),
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      type: "website",
      ...(ogImageUrl ? { images: [{ url: ogImageUrl }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      ...(ogImageUrl ? { images: [ogImageUrl] } : {}),
    },
    robots: blockIndexing
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}

/** Map a Sanity SEO object (+ page fallbacks) into Metadata. */
export function buildMetadataFromSeo({
  seo,
  fallbackTitle,
  fallbackDescription,
  path = "/",
  fallbackOgImageUrl,
}: {
  seo?: SeoContent | null;
  fallbackTitle: string;
  fallbackDescription: string;
  path?: string;
  fallbackOgImageUrl?: string | null;
}): Metadata {
  const title = seo?.metaTitle?.trim() || fallbackTitle;
  const description = seo?.metaDescription?.trim() || fallbackDescription;
  const canonicalPath = seo?.canonicalPath?.trim() || path;
  const ogTitle = seo?.ogTitle?.trim() || title;
  const ogDescription = seo?.ogDescription?.trim() || description;
  const ogImageUrl = seo?.ogImage?.publicUrl || fallbackOgImageUrl || null;

  const metadata = buildPageMetadata({
    title,
    description,
    path: canonicalPath,
    noIndex: Boolean(seo?.noIndex),
    ogImageUrl,
  });

  const socialTitle =
    ogTitle === siteConfig.name ? ogTitle : `${ogTitle} | ${siteConfig.name}`;

  return {
    ...metadata,
    openGraph: {
      ...metadata.openGraph,
      title: socialTitle,
      description: ogDescription,
    },
    twitter: {
      ...metadata.twitter,
      title: socialTitle,
      description: ogDescription,
    },
  };
}
