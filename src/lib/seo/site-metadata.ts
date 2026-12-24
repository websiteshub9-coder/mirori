import type { Metadata } from "next";

import { absoluteUrl } from "@/config/site";
import { buildMetadataFromSeo } from "@/lib/seo/metadata";
import { getSiteSettings } from "@/sanity/lib/content";

type Input = Parameters<typeof buildMetadataFromSeo>[0];

/** Mirori wordmark on the brand colours. Used until the client uploads a sharing image. */
export const BRAND_SOCIAL_CARD = "/images/brand/mirori-social-card.png";

/** Page metadata, with the sharing image from Website settings when a page has none. */
export async function buildSiteMetadata(input: Input): Promise<Metadata> {
  if (input.seo?.ogImage?.publicUrl || input.fallbackOgImageUrl) {
    return buildMetadataFromSeo(input);
  }
  const settings = await getSiteSettings().catch(() => null);
  return buildMetadataFromSeo({
    ...input,
    fallbackOgImageUrl: settings?.defaultOgImage?.publicUrl || absoluteUrl(BRAND_SOCIAL_CARD),
  });
}
