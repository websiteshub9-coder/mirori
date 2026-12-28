import type { MediaRefContent, R2MediaContent } from "@/types/content";

export type ResolvedMedia = {
  source: "r2" | "sanity" | "local";
  url: string;
  alt?: string;
  width?: number;
  height?: number;
  mediaType: "image" | "video";
  r2?: R2MediaContent;
};

function isLocalPublicPath(url: string): boolean {
  return url.startsWith("/") && !url.startsWith("//");
}

/**
 * Resolve a mediaRef to a public URL + alt for rendering.
 * An uploaded Sanity image always wins, so replacing an older hosted file takes effect.
 * Otherwise records with only a hosted file (`r2`) keep rendering.
 * Relative `/images/...` paths are allowed for local fixtures only.
 */
export function resolveMediaRef(media: MediaRefContent | null | undefined): ResolvedMedia | null {
  if (!media) return null;

  const sanityUrl = media.sanityImage?.asset?.url?.trim() || null;
  const r2Url = media.r2?.publicUrl?.trim() || null;
  const source = sanityUrl ? "sanity" : r2Url ? "r2" : null;
  if (!source) return null;

  if (source === "r2") {
    const r2 = media.r2;
    if (!r2?.publicUrl?.trim()) return null;
    const local = isLocalPublicPath(r2.publicUrl);
    return {
      source: local ? "local" : "r2",
      url: r2.publicUrl.trim(),
      alt: r2.altText ?? undefined,
      width: r2.width ?? undefined,
      height: r2.height ?? undefined,
      mediaType: r2.mediaType === "video" ? "video" : "image",
      r2,
    };
  }

  const image = media.sanityImage;
  const url = image?.asset?.url?.trim();
  if (!url) return null;

  return {
    source: "sanity",
    url,
    alt: image?.alt ?? undefined,
    width: image?.asset?.metadata?.dimensions?.width ?? undefined,
    height: image?.asset?.metadata?.dimensions?.height ?? undefined,
    mediaType: "image",
  };
}

export function resolvePriceLabel(
  pricing:
    | {
        priceOnRequest?: boolean | null;
        price?: number | null;
        currency?: string | null;
        priceLabel?: string | null;
      }
    | null
    | undefined,
): string | null {
  if (!pricing) return null;
  const hasAmount = typeof pricing.price === "number" && Number.isFinite(pricing.price);
  const label = pricing.priceLabel?.trim();
  // A leftover “Price on request” label must not hide an amount once the switch is off.
  const staleLabel = hasAmount && !pricing.priceOnRequest && /^price on request/i.test(label ?? "");
  if (label && !staleLabel) return label;
  if (pricing.priceOnRequest) return "Price on request";
  if (typeof pricing.price === "number" && hasAmount) {
    const currency = pricing.currency || "GBP";
    try {
      return new Intl.NumberFormat("en-GB", {
        style: "currency",
        currency,
        // £85 stays £85; £12.50 keeps its pence.
        minimumFractionDigits: Number.isInteger(pricing.price) ? 0 : 2,
        maximumFractionDigits: Number.isInteger(pricing.price) ? 0 : 2,
      }).format(pricing.price);
    } catch {
      return `${currency} ${pricing.price}`;
    }
  }
  return null;
}

/** Create a local fixture mediaRef pointing at a public asset path. */
export function localFixtureMedia(
  path: string,
  altText: string,
  options?: { width?: number; height?: number },
): MediaRefContent {
  return {
    source: "r2",
    r2: {
      objectKey: `fixtures${path.replace(/^\/images\/fixtures/, "")}`,
      publicUrl: path,
      mediaType: "image",
      altText,
      width: options?.width ?? 1200,
      height: options?.height ?? 1600,
      clientApprovalStatus: "approved",
      licenceType: "owned",
    },
  };
}
