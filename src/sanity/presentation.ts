/**
 * Presentation Tool / Visual Editing configuration.
 * Draft enable uses next-sanity `defineEnableDraftMode` at `/api/draft-mode/enable`.
 */

export const presentationConfig = {
  previewUrl: {
    origin: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
    previewMode: {
      enable: "/api/draft-mode/enable",
      disable: "/api/draft-mode/disable",
    },
  },
} as const;
