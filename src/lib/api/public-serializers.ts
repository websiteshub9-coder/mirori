import { locationPathFromSlug } from "@/features/locations/lib/location-slugs";
import {
  equipmentPathFromSlug,
  servicePathFromSlug,
} from "@/lib/content/service-paths";
import { resolvePriceLabel } from "@/sanity/lib/media";
import type {
  EquipmentCardContent,
  FaqContent,
  LocationPageContent,
  PricingContent,
  ServiceCardContent,
} from "@/types/content";

function serializePricing(pricing: PricingContent | null | undefined) {
  if (!pricing) {
    return {
      available: false,
      priceOnRequest: true,
      label: null as string | null,
      amount: null as number | null,
      currency: null as string | null,
    };
  }

  const label = resolvePriceLabel(pricing);
  const hasAmount =
    typeof pricing.price === "number" &&
    Number.isFinite(pricing.price) &&
    !pricing.priceOnRequest;

  return {
    available: Boolean(label),
    priceOnRequest: Boolean(pricing.priceOnRequest) || !hasAmount,
    label,
    amount: hasAmount ? pricing.price! : null,
    currency: hasAmount ? pricing.currency || "GBP" : null,
    explanation: pricing.pricingExplanation ?? null,
  };
}

export function serializePublicService(service: ServiceCardContent) {
  return {
    id: service._id,
    title: service.title,
    slug: service.slug,
    summary: service.summary ?? service.shortDescription ?? null,
    featured: Boolean(service.featured),
    sortOrder: service.sortOrder ?? null,
    pricing: serializePricing(service.pricing),
    path: servicePathFromSlug(service.slug),
  };
}

export function serializePublicEquipment(item: EquipmentCardContent) {
  return {
    id: item._id,
    title: item.title,
    slug: item.slug,
    summary: item.summary ?? item.shortDescription ?? null,
    category: item.category
      ? {
          title: item.category.title,
          slug: item.category.slug,
        }
      : item.categoryKey
        ? { title: item.categoryKey, slug: null }
        : null,
    availability: item.availability ?? null,
    unit: item.unit ?? null,
    featured: Boolean(item.featured),
    pricing: serializePricing(item.pricing),
    path: equipmentPathFromSlug(item.slug),
  };
}

function faqAnswerText(faq: FaqContent): string | null {
  if (typeof faq.answerPlain === "string" && faq.answerPlain.trim()) {
    return faq.answerPlain.trim();
  }
  if (typeof faq.answer === "string" && faq.answer.trim()) {
    return faq.answer.trim();
  }
  return null;
}

export function serializePublicFaq(faq: FaqContent) {
  return {
    id: faq._id,
    question: faq.question,
    answer: faqAnswerText(faq),
    category: faq.category ?? null,
    featured: Boolean(faq.featured),
  };
}

export function serializePublicServiceArea(location: LocationPageContent) {
  return {
    id: location._id,
    title: location.title,
    slug: location.slug,
    summary: location.summary ?? location.introduction ?? null,
    path: locationPathFromSlug(location.slug),
    // Explicit: location pages describe service coverage, not physical offices.
    impliesPhysicalOffice: false,
  };
}
