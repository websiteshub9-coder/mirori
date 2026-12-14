/**
 * Presentation Tool / Visual Editing preparation.
 * Configure preview URLs once NEXT_PUBLIC_SITE_URL and Sanity project exist.
 *
 * Live preview is NOT claimed working until credentials are connected and a
 * Presentation session is verified end-to-end.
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
