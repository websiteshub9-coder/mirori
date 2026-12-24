import type { Metadata } from "next";

import { proposedRoutes } from "@/config/routes";
import { OffersPageTemplate } from "@/features/offers/offers-page-template";
import { buildSiteMetadata } from "@/lib/seo/site-metadata";
import { getCurrentOffers } from "@/sanity/lib/content";

export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const offers = await getCurrentOffers();
  return buildSiteMetadata({
    // An empty page has nothing for Google to show.
    seo: offers?.length ? null : { noIndex: true },
    fallbackTitle: "Offers",
    fallbackDescription: "Current offers on Mirori event experiences and equipment hire.",
    path: proposedRoutes.offers,
  });
}

export default async function OffersPage() {
  return <OffersPageTemplate offers={(await getCurrentOffers()) ?? []} />;
}
