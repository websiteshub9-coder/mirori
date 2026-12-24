import {
  validateHeroFallbackMedia,
  validateMediaRefValue,
  type MediaRefValidationValue,
} from "./validation";

function asMediaRef(value: unknown): MediaRefValidationValue | undefined {
  return value as MediaRefValidationValue | undefined;
}

/** Meaningful / content-bearing public images — require descriptive alt when media is present. */
export function validateDescriptiveMediaRef(value: unknown): string | true {
  return validateMediaRefValue(asMediaRef(value), {
    requirePayload: false,
    altMode: "descriptive",
  });
}

/** Required public media slot (e.g. gallery item) — payload + descriptive alt. */
export function validateRequiredDescriptiveMediaRef(value: unknown): string | true {
  return validateMediaRefValue(asMediaRef(value), {
    requirePayload: true,
    altMode: "descriptive",
  });
}

/**
 * Decorative or unused optional supporting media — empty alt is allowed.
 * Presence of the parent section alone does not make this media mandatory.
 */
export function validateOptionalDecorativeMediaRef(value: unknown): string | true {
  return validateMediaRefValue(asMediaRef(value), {
    requirePayload: false,
    altMode: "allowEmpty",
  });
}

/** Hero fallback image — non-blocking when collage polaroids are in use. */
export function validateHeroFallbackMediaRef(
  value: unknown,
  polaroids: unknown,
): string | true {
  return validateHeroFallbackMedia(
    asMediaRef(value),
    polaroids as
      | Array<{ media?: MediaRefValidationValue | null } | null>
      | null
      | undefined,
  );
}

/** A photo entry needs a photo. Its description is only advised, so it is checked separately. */
export function validateRequiredMediaRef(value: unknown): string | true {
  return validateMediaRefValue(asMediaRef(value), {
    requirePayload: true,
    altMode: "allowEmpty",
  });
}
