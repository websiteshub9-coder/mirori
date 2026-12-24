import { proposedRoutes } from "@/config/routes";
import { isValidHref } from "@/sanity/lib/validation";

/** The two policies that keep their own short address. All others live under /legal/. */
const DEDICATED: Record<string, string> = {
  "privacy-policy": proposedRoutes.privacy,
  "cookie-policy": proposedRoutes.cookies,
};

export function legalPathFromSlug(slug: string): string {
  return DEDICATED[slug] ?? `/legal/${slug}/`;
}

export function hasDedicatedLegalPage(slug: string): boolean {
  return Object.hasOwn(DEDICATED, slug);
}

/** Earlier content holds the full address on mirori.co.uk, where the old website has no such page. */
export function resolvePrivacyHref(stored: string | null | undefined): string {
  const href = stored?.trim();
  const isOwnPage = !href || /^https?:\/\/(?:www\.)?mirori\.co\.uk\/privacy-policy\/?$/i.test(href);
  return isOwnPage || !isValidHref(href) ? proposedRoutes.privacy : href;
}
