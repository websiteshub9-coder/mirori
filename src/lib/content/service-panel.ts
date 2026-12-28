import { resolveMediaRef } from "@/sanity/lib/media";
import type { MediaRefContent, ServiceCardContent } from "@/types/content";

/**
 * Image for a homepage service panel: the dedicated panel image when it
 * resolves to a real image, otherwise the service hero media.
 */
export function getServicePanelImage(
  service: Pick<ServiceCardContent, "homepagePanelImage" | "heroMedia">,
): MediaRefContent | null {
  const panel = service.homepagePanelImage;
  if (panel && resolveMediaRef(panel)) return panel;
  return service.heroMedia ?? null;
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/**
 * CSS object-position derived from the Studio image hotspot so the focal
 * point (faces) stays visible when the panel crops. Returns undefined when
 * no hotspot is set (browser default: centred).
 */
export function hotspotObjectPosition(
  media: MediaRefContent | null | undefined,
): string | undefined {
  const hotspot = media?.sanityImage?.hotspot;
  if (!hotspot) return undefined;
  const { x, y } = hotspot;
  if (typeof x !== "number" || typeof y !== "number") return undefined;
  if (!Number.isFinite(x) || !Number.isFinite(y)) return undefined;
  return `${(clamp01(x) * 100).toFixed(1)}% ${(clamp01(y) * 100).toFixed(1)}%`;
}

/** Fallback panel titles when CMS homepageTitle is empty. */
const PANEL_TITLE_FALLBACKS: Record<string, string> = {
  "360-photo-booth-hire": "360° Photo Booth",
  "ai-photo-booth-hire": "AI Photo Booth",
  "wedding-event-photography": "Wedding and Events Photography and Video",
  "event-equipment-supplies": "Events - Exhibitions - Occasions Hire Equipment",
};

const PANEL_DESCRIPTION_FALLBACKS: Record<string, string> = {
  "360-photo-booth-hire": "Fun 360° videos to remember your event.",
  "ai-photo-booth-hire": "Creative AI photos and instant keepsakes.",
  "wedding-event-photography": "Beautiful photos and videos of your special day.",
  "event-equipment-supplies": "Lighting, backdrops and event essentials.",
};

export function getServicePanelTitle(service: ServiceCardContent): string {
  const custom = service.homepageTitle?.trim();
  if (custom) return custom;
  return PANEL_TITLE_FALLBACKS[service.slug] || service.title;
}

export function getServicePanelDescription(service: ServiceCardContent): string {
  const fromCms = service.shortDescription?.trim() || service.summary?.trim();
  if (fromCms) return fromCms;
  return PANEL_DESCRIPTION_FALLBACKS[service.slug] || "";
}
