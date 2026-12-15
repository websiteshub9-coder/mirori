# Homepage service panel video

## Current storage (phase 1)

- Optional `panelVideo.file` on each `service` document.
- Binary storage: **Sanity native file assets** (`file` → `asset->url`).
- Formats: MP4 / WebM only in Studio.
- Guidance: 5–10 seconds, compressed, web-optimised, muted on the site.
- Optional `panelVideo.poster` (`mediaRef`); falls back to `heroMedia`.

## Frontend behaviour

- Muted, loop, `playsInline`, autoplay only while in viewport.
- `object-fit: cover` inside existing service panel dimensions.
- Lazy-load / pause when off-screen.
- `prefers-reduced-motion`: show poster / hero image, no autoplay.
- No custom video player UI or streaming platform.

## Future R2 migration (no content-model redesign)

- `panelVideo.r2` (`r2Media`) is already in the schema (hidden in Studio for now).
- When Cloudflare R2 is connected, the homepage resolver already prefers an R2 video URL when `mediaType === "video"`.
- Migration path: upload binaries to R2, fill `panelVideo.r2`, keep or clear the Sanity file.

Do **not** introduce Supabase Storage or a second CMS media system.
