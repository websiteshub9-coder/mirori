# Sanity architecture

## Status

**Connected to project `cvubs1pr` / dataset `production`.** Schemas, queries, Studio (`/studio`), draft-mode routes, and webhook revalidation are implemented. Seed missing shells with `pnpm sanity:seed` (requires Editor write token). Live `defineLive` migration is deferred; publish updates use cache tags + `/api/webhooks/sanity`.

## Goals

- Client manages business content without code edits
- Draft → review → publish workflows
- Presentation / draft preview via secure enable route
- Media: Sanity Studio uploads now; Cloudflare R2 remains the long-term binary pipeline (`r2Media` / `mediaRef`)

## Configuration files

| File | Role |
| --- | --- |
| `sanity.config.ts` | Studio config, plugins, singleton guards, Presentation |
| `sanity.cli.ts` | CLI project binding |
| `src/sanity/env.ts` | Env helpers (public vs private) |
| `src/sanity/client.ts` | Published + preview clients + `sanityFetch` |
| `src/sanity/lib/content.ts` | Typed content accessors (server) |
| `src/sanity/lib/validation.ts` | Shared validation helpers |
| `src/sanity/lib/media.ts` | mediaRef / price resolvers |
| `src/sanity/lib/singletons.ts` | Singleton IDs |
| `src/sanity/image.ts` | Sanity image URL builder |
| `src/sanity/structure.ts` | Desk structure |
| `src/sanity/schemas/` | Document + object + section schemas |
| `src/sanity/queries/` | GROQ registry + fragments |
| `src/sanity/sections/registry.ts` | Frontend section allow-list |
| `src/sanity/fixtures/` | Explicit local/preview fixtures |
| `src/types/content.ts` | Typed content contracts |
| `scripts/seed-sanity.mjs` | Idempotent initial content seed |

## How the frontend consumes content

1. Server components / route handlers call helpers in `src/sanity/lib/content.ts`.
2. Helpers use `sanityFetch` + queries from `src/sanity/queries`.
3. Results follow contracts in `src/types/content.ts`.
4. If Sanity is unconfigured, helpers return `null` — **no fake production fallback**.
5. Optional fixtures require `MIRORI_USE_DEV_FIXTURES=true` in development, or explicit `MIRORI_PREVIEW_MODE=true` on Vercel. Fixtures never override real Sanity documents when present.

Do not put GROQ inside presentation components.

## Environment variables

Public (browser-safe):

- `NEXT_PUBLIC_SANITY_PROJECT_ID`
- `NEXT_PUBLIC_SANITY_DATASET`
- `NEXT_PUBLIC_SANITY_API_VERSION`

Server-only:

- `SANITY_API_READ_TOKEN` — drafts / presentation
- `SANITY_API_WRITE_TOKEN` — seed/scripts only
- `SANITY_REVALIDATE_SECRET` — webhook/revalidate (+ not used by Presentation enable; that uses Sanity’s preview secret)

Never put tokens in `NEXT_PUBLIC_*`.

## Caching / revalidation

- Published fetches use `next.revalidate` (default 60s) + cache tags (`contentTags`)
- Preview fetches use `cache: "no-store"`
- Webhook → `POST /api/webhooks/sanity` → tag/path plan from `src/lib/sanity/revalidate-map.ts`
- Manual → `POST /api/revalidate`

## Visual Editing / Presentation

- Presentation tool registered
- Draft-mode enable uses `defineEnableDraftMode` from `next-sanity/draft-mode`
- Draft-mode disable route implemented
- Full `defineLive` wiring deferred (`src/sanity/live.ts` reports `enabled: false`)

## Architectural decisions

1. **Singletons over duplicate globals** — business info lives in `siteSettings`.
2. **Discriminated sections** — typed objects, not free-form keys.
3. **`mediaRef` wraps Sanity upload + R2** — one frontend contract; R2 uploader comes later.
4. **Weak references** for optional relations so deletes do not hard-break parents.
5. **No production fixture fallbacks** — unconfigured/empty Sanity returns controlled empty UI.
6. **locationPage = service areas** — not invented office addresses.
