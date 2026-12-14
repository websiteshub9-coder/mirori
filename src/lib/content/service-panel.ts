import type { ServiceCardContent } from "@/types/content";

/** Fallback panel titles when CMS homepageTitle is empty. */
const PANEL_TITLE_FALLBACKS: Record<string, string> = {
  "360-photo-booth-hire": "360° Photo Booth",
  "ai-photo-booth-hire": "AI Photo Booth",
  "wedding-event-photography": "Wedding Photography",
  "event-equipment-supplies": "Event Equipment",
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
