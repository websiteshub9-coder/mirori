import { proposedRoutes } from "@/config/routes";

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
