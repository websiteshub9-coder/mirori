import { createImageUrlBuilder } from "@sanity/image-url";
import type { SanityImageSource } from "@sanity/image-url";

import { dataset, isSanityConfigured, projectId } from "./env";

/**
 * Sanity Image URL builder — for any residual Sanity-hosted assets only.
 * Primary website media is served from Cloudflare R2 (see src/lib/media).
 */
const builder = isSanityConfigured()
  ? createImageUrlBuilder({ projectId, dataset })
  : null;

export function urlForImage(source: SanityImageSource) {
  if (!builder) {
    throw new Error("Sanity image builder unavailable — project is not configured.");
  }
  return builder.image(source);
}
