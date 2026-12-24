import type { PricingContent } from "@/types/content";

/**
 * An Offer only when a real price is published. "Price on request" is not an offer, and
 * nothing here states stock, because the website does not track it.
 */
export function buildOfferJsonLd(pricing: PricingContent | null | undefined, url: string) {
  const price = pricing?.price;
  if (typeof price !== "number" || !(price > 0) || pricing?.priceOnRequest) return undefined;
  const priceCurrency = pricing?.currency || "GBP";
  const isStartingPrice = /\b(?:from|starting|starts)\b/i.test(pricing?.priceLabel ?? "");
  return {
    "@type": "Offer",
    url,
    priceCurrency,
    ...(isStartingPrice
      ? { priceSpecification: { "@type": "PriceSpecification", minPrice: price, priceCurrency } }
      : { price }),
  };
}
