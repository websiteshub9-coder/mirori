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

export function getSiteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL ?? siteConfig.defaultUrl;
}
