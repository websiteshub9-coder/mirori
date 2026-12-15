/**
 * Live Content / Visual Editing boundary.
 *
 * Published pages continue to use `sanityFetch` + cache tags + webhook revalidation.
 * Presentation draft mode uses `/api/draft-mode/enable` (`defineEnableDraftMode`).
 *
 * Full `defineLive` cache-component migration is deferred so we do not rewrite every
 * content loader mid-integration. Status reflects what is verified today.
 */

import { getSanityReadToken, isSanityConfigured } from "./env";

export const sanityLiveStatus = {
  enabled: false,
  reason:
    "Webhook tag revalidation + draft-mode enable are the active publish/preview paths. defineLive can be migrated later without changing schemas.",
  prerequisites: {
    projectConfigured: isSanityConfigured(),
    readTokenPresent: Boolean(getSanityReadToken()),
    draftModeRoutes: true,
    presentationToolRegistered: true,
    defineLiveWired: false,
    webhookRevalidation: true,
  },
} as const;

export function isSanityLiveEnabled(): boolean {
  return sanityLiveStatus.enabled;
}
