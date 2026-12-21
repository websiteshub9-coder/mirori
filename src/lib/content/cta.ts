import { stegaClean } from "next-sanity";

import type { CtaContent } from "@/types/content";

/** Trimmed text, or null when empty. */
export function cleanText(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

/**
 * A CTA with both a label and a destination, or null. Draft previews stega-encode strings,
 * so the href and style are cleaned before they reach links and style lookups.
 */
export function usableCta(cta: CtaContent | null | undefined): CtaContent | null {
  if (!cta) return null;
  const label = cleanText(cta.label);
  const href = cleanText(stegaClean(cta.href));
  if (!label || !href) return null;
  return { ...cta, label, href, style: stegaClean(cta.style) ?? null };
}
