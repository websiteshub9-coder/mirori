/**
 * Live Content / Visual Editing boundary.
 *
 * Status: prepared, not live-verified.
 * Wire `defineLive` from next-sanity after:
 * - NEXT_PUBLIC_SANITY_PROJECT_ID
 * - SANITY_API_READ_TOKEN
 * - draft-mode enable/disable routes (implemented)
 * - Presentation tool session verified in Studio
 */

import { isSanityConfigured, getSanityReadToken } from "./env";

export const sanityLiveStatus = {
  enabled: false,
  reason:
    "Enable next-sanity defineLive + verified Presentation after SANITY_API_READ_TOKEN is provisioned and tested.",
  prerequisites: {
    projectConfigured: isSanityConfigured(),
    readTokenPresent: Boolean(getSanityReadToken()),
    draftModeRoutes: true,
    presentationToolRegistered: true,
    defineLiveWired: false,
  },
} as const;

/**
 * Placeholder export so feature modules can gate live behaviour.
 * Do not claim Visual Editing works until defineLive is wired and tested.
 */
export function isSanityLiveEnabled(): boolean {
  return sanityLiveStatus.enabled;
}
