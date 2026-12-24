/**
 * Static site configuration used before Sanity site settings are connected.
 * Business content (prices, copy, contact details) must move to Sanity — not here.
 */
export const siteConfig = {
  name: "Mirori",
  legalName: "Mirori",
  tagline: "Extraordinary Event Moments",
  domain: "mirori.co.uk",
  /** Production site URL once DNS cutover is approved. Local default for Phase 1. */
  defaultUrl: "http://localhost:3000",
  locale: "en-GB",
  region: "GB",
  /** Planned public media domain — do not configure DNS in Phase 1. */
  mediaDomain: "media.mirori.co.uk",
  social: {
    /** Populate from Sanity / client-approved channels in later phases. */
    whatsapp: null as string | null,
    instagram: null as string | null,
  },
} as const;

/**
 * Public address of a page, in the form the site actually serves (no trailing slash).
 * Use it for canonical, sitemap and structured-data addresses, which must not redirect.
 */
export function absoluteUrl(path: string): string {
  const url = new URL(path, getSiteUrl());
  if (url.pathname !== "/") url.pathname = url.pathname.replace(/\/+$/, "");
  return url.toString();
}

export function getSiteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL ?? siteConfig.defaultUrl;
}
