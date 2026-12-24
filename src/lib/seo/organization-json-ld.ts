import { getSiteUrl, siteConfig } from "@/config/site";
import { resolveContactLinks } from "@/lib/contact/contact-links";
import { resolveMediaRef } from "@/sanity/lib/media";
import type { SiteSettingsContent } from "@/types/content";

/** One identifier for the business, so every page refers to the same organisation. */
export function organizationId(): string {
  return `${getSiteUrl().replace(/\/$/, "")}/#organization`;
}

/**
 * Organization / LocalBusiness JSON-LD from approved site settings only.
 * Does not invent addresses, ratings, or opening hours.
 */
export function buildOrganizationJsonLd(
  siteSettings: SiteSettingsContent | null | undefined,
): Record<string, unknown> {
  const siteUrl = getSiteUrl();
  const links = resolveContactLinks(siteSettings);
  const name = siteSettings?.legalName?.trim() || siteSettings?.siteName?.trim() || siteConfig.name;
  const description =
    siteSettings?.businessDescription?.trim() ||
    siteSettings?.tagline?.trim() ||
    undefined;

  const sameAs = (siteSettings?.socialLinks ?? [])
    .map((link) => link.url?.trim())
    .filter((url): url is string => Boolean(url));

  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": organizationId(),
    name,
    url: siteUrl,
    ...(description ? { description } : {}),
    ...(links.email ? { email: links.email } : {}),
    ...(links.phoneDisplay ? { telephone: links.phoneDisplay } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };

  const logo = resolveMediaRef(siteSettings?.logo)?.url;
  if (logo) jsonLd.logo = logo;

  const address = siteSettings?.address;
  const hasAddress = Boolean(
    address?.line1?.trim() ||
      address?.city?.trim() ||
      address?.displayText?.trim(),
  );

  if (hasAddress && address) {
    jsonLd["@type"] = ["Organization", "LocalBusiness"];
    jsonLd.address = {
      "@type": "PostalAddress",
      ...(address.line1 ? { streetAddress: address.line1 } : {}),
      ...(address.city ? { addressLocality: address.city } : {}),
      ...(address.region ? { addressRegion: address.region } : {}),
      ...(address.postalCode ? { postalCode: address.postalCode } : {}),
      ...(address.country ? { addressCountry: address.country } : {}),
    };
  }

  const areas = siteSettings?.serviceAreas?.filter((area) => area?.trim()) ?? [];
  if (areas.length > 0) {
    jsonLd.areaServed = areas.map((area) => ({
      "@type": "Place",
      name: area,
    }));
  }

  return jsonLd;
}

export function buildWebsiteJsonLd(): Record<string, unknown> {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    url: siteUrl,
    publisher: { "@id": organizationId() },
  };
}
