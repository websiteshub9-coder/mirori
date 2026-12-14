/**
 * Pure validation helpers used by Sanity schemas and unit tests.
 * Keep these free of Sanity runtime imports so Vitest can exercise them.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?[0-9\s().-]{7,20}$/;
const PATH_PATTERN = /^\/[A-Za-z0-9\-._~:/?#[\]@!$&'()*+,;=%]*$/;
const ABSOLUTE_URL_PATTERN = /^https?:\/\/.+/i;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isValidEmail(value: string | undefined | null): boolean {
  if (!value?.trim()) return false;
  return EMAIL_PATTERN.test(value.trim());
}

export function isValidPhone(value: string | undefined | null): boolean {
  if (!value?.trim()) return false;
  return PHONE_PATTERN.test(value.trim());
}

export function isValidInternalPath(value: string | undefined | null): boolean {
  if (!value?.trim()) return false;
  return PATH_PATTERN.test(value.trim());
}

export function isValidAbsoluteUrl(value: string | undefined | null): boolean {
  if (!value?.trim()) return false;
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return ABSOLUTE_URL_PATTERN.test(value.trim());
  }
}

export function isValidHref(value: string | undefined | null): boolean {
  if (!value?.trim()) return false;
  const trimmed = value.trim();
  if (trimmed.startsWith("/")) return isValidInternalPath(trimmed);
  if (trimmed.startsWith("mailto:") || trimmed.startsWith("tel:")) return trimmed.length > 7;
  return isValidAbsoluteUrl(trimmed);
}

export function isValidSlug(value: string | undefined | null): boolean {
  if (!value?.trim()) return false;
  return SLUG_PATTERN.test(value.trim());
}

export type PricingFields = {
  priceOnRequest?: boolean | null;
  price?: number | null;
  priceLabel?: string | null;
};

/**
 * Pricing rules:
 * - priceOnRequest=true → numeric price must be empty
 * - priceOnRequest=false/undefined → if price is set it must be >= 0
 * Never invent prices; empty is valid until Mirori approves content.
 */
export function validatePricing(fields: PricingFields): string | true {
  const onRequest = Boolean(fields.priceOnRequest);
  const price = fields.price;

  if (onRequest && typeof price === "number") {
    return "Clear the numeric price when Price on request is enabled.";
  }

  if (typeof price === "number" && (!Number.isFinite(price) || price < 0)) {
    return "Price must be a non-negative number.";
  }

  if (fields.priceLabel && fields.priceLabel.length > 80) {
    return "Price label must be 80 characters or fewer.";
  }

  return true;
}

export const HOMEPAGE_SECTION_TYPES = [
  "servicesOverviewSection",
  "brandIntroSection",
  "experienceOrbitSection",
  "featuredGallerySection",
  "whyChooseSection",
  "enquirySection",
  "heroSection",
  "testimonialsSection",
  "eventTypesSection",
  "howItWorksSection",
  "featuredEquipmentSection",
  "faqPreviewSection",
  "ctaBannerSection",
  "richTextSection",
] as const;

export type HomepageSectionType = (typeof HOMEPAGE_SECTION_TYPES)[number];

export function isHomepageSectionType(value: string): value is HomepageSectionType {
  return (HOMEPAGE_SECTION_TYPES as readonly string[]).includes(value);
}

export function validateCanonicalPath(value: string | undefined | null): string | true {
  if (!value?.trim()) return true;
  if (!isValidInternalPath(value.trim())) {
    return "Canonical path must start with / (e.g. /about/).";
  }
  return true;
}
