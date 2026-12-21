/**
 * Pure validation helpers used by Sanity schemas and unit tests.
 * Keep these free of Sanity runtime imports so Vitest can exercise them.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?[0-9\s().-]{7,20}$/;
const PATH_PATTERN = /^\/[A-Za-z0-9\-._~:/?#[\]@!$&'()*+,;=%]*$/;
const ABSOLUTE_URL_PATTERN = /^https?:\/\/.+/i;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SECTION_ANCHOR_PATTERN = /^#[A-Za-z][A-Za-z0-9_-]*$/;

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
  if (trimmed.startsWith("#")) return SECTION_ANCHOR_PATTERN.test(trimmed);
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

/** Shape used by Studio mediaRef / r2Media custom validators (pure, testable). */
export type R2MediaValidationValue = {
  objectKey?: string | null;
  publicUrl?: string | null;
  mediaType?: string | null;
  altText?: string | null;
  originalFilename?: string | null;
  mimeType?: string | null;
};

export type MediaRefValidationValue = {
  source?: string | null;
  r2?: R2MediaValidationValue | null;
  sanityImage?: {
    asset?: { _ref?: string | null } | null;
    alt?: string | null;
  } | null;
};

export function isEmptyR2Media(value: R2MediaValidationValue | null | undefined): boolean {
  if (!value || typeof value !== "object") return true;
  return !(
    value.objectKey?.trim() ||
    value.publicUrl?.trim() ||
    value.mediaType?.trim() ||
    value.originalFilename?.trim() ||
    value.mimeType?.trim() ||
    value.altText?.trim()
  );
}

/**
 * Alt-text policy for Studio image fields.
 * - descriptive: meaningful/content images need non-empty alt when media is present
 * - allowEmpty: decorative or unused optional slots may use empty alt (`alt=""`)
 * - skip: do not enforce alt here (parent field owns the rule — avoids duplicates)
 */
export type MediaAltMode = "descriptive" | "allowEmpty" | "skip";

export function hasMediaRefPayload(
  value: MediaRefValidationValue | null | undefined,
): boolean {
  if (!value || typeof value !== "object") return false;
  if (value.sanityImage?.asset?._ref) return true;
  return !isEmptyR2Media(value.r2);
}

export type ValidateR2MediaOptions = {
  altMode?: MediaAltMode;
};

/**
 * R2 media objects are optional when completely empty (nested under Sanity uploads,
 * optional SEO OG images, unused poster slots). Once any R2 field is set, require
 * object key + https public URL + media type. Alt is required for images only when
 * altMode is descriptive (default).
 */
export function validateR2MediaValue(
  value: R2MediaValidationValue | null | undefined,
  options: ValidateR2MediaOptions = {},
): string | true {
  if (isEmptyR2Media(value)) return true;

  const altMode = options.altMode ?? "descriptive";
  const objectKey = value?.objectKey?.trim() ?? "";
  const publicUrl = value?.publicUrl?.trim() ?? "";
  const mediaType = value?.mediaType?.trim() ?? "";

  if (!objectKey) {
    return "R2 object key is required when R2 media is used.";
  }
  if (!publicUrl) {
    return "Public media URL is required when R2 media is used.";
  }
  if (!isValidAbsoluteUrl(publicUrl) || !publicUrl.startsWith("https://")) {
    return "Public media URL must be a valid https URL.";
  }
  if (mediaType !== "image" && mediaType !== "video") {
    return "Media type is required when R2 media is used.";
  }
  if (mediaType === "image" && altMode === "descriptive" && !value?.altText?.trim()) {
    return "Add descriptive alt text for this image, or clear unused media.";
  }
  return true;
}

export type ValidateMediaRefOptions = {
  /** When true, empty media fails (e.g. required gallery item media). */
  requirePayload?: boolean;
  /**
   * Alt policy when an image payload is present.
   * Default `descriptive` keeps accessibility for public content images.
   */
  altMode?: MediaAltMode;
};

/**
 * mediaRef validation:
 * - Empty / source-only values are valid unless requirePayload is set.
 * - source=sanity → require Sanity asset; ignore empty nested R2.
 * - source=r2 → require complete R2 fields via validateR2MediaValue.
 * - Alt text follows altMode (descriptive by default when media is present).
 */
export function validateMediaRefValue(
  value: MediaRefValidationValue | null | undefined,
  options: ValidateMediaRefOptions = {},
): string | true {
  const requirePayload = Boolean(options.requirePayload);
  const altMode = options.altMode ?? "descriptive";

  if (!value || typeof value !== "object") {
    return requirePayload ? "Add media for this field." : true;
  }

  const hasSanityAsset = Boolean(value.sanityImage?.asset?._ref);
  const r2Empty = isEmptyR2Media(value.r2);
  const source = value.source?.trim() || (hasSanityAsset ? "sanity" : r2Empty ? "" : "r2");

  if (!hasSanityAsset && r2Empty) {
    return requirePayload
      ? "Upload a Sanity image (recommended), or switch media source to Cloudflare R2 and complete those fields."
      : true;
  }

  if (source === "r2") {
    const r2Result = validateR2MediaValue(value.r2, { altMode });
    if (r2Result !== true) return r2Result;
    return true;
  }

  // Sanity workflow (default)
  if (!hasSanityAsset) {
    if (!r2Empty) {
      return "Clear unused R2 fields, or switch Media source to Cloudflare R2.";
    }
    return requirePayload
      ? "Upload an image, or switch source to R2 if you already have production media URLs."
      : true;
  }

  if (altMode === "descriptive" && !value.sanityImage?.alt?.trim()) {
    return "Add descriptive alt text for this image, or clear unused media.";
  }

  return true;
}

/**
 * Hero fallback: only require descriptive alt when the fallback is the active
 * public image (no collage frames with media). Unused fallbacks must not block publish.
 */
export function validateHeroFallbackMedia(
  value: MediaRefValidationValue | null | undefined,
  polaroids: Array<{ media?: MediaRefValidationValue | null } | null> | null | undefined,
): string | true {
  const hasCollage = Boolean(
    polaroids?.some((frame) => hasMediaRefPayload(frame?.media ?? undefined)),
  );
  return validateMediaRefValue(value, {
    requirePayload: false,
    altMode: hasCollage ? "allowEmpty" : "descriptive",
  });
}
