# Sanity architecture

## Status

**Phase 2A complete (schemas, queries, Studio, draft routes).** No real Sanity project ID or tokens are committed. Studio route exists at `/studio` and shows setup guidance until credentials are provided. Live Presentation / Visual Editing is prepared but **not verified**.

## Goals

- Client manages business content without code edits
- Draft → review → publish workflows
- Visual Editing / Presentation ready for enablement
- Media binaries in R2; Sanity stores metadata references (`r2Media` / `mediaRef`)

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
| `src/sanity/image.ts` | Sanity image URL builder (non-primary media) |
| `src/sanity/structure.ts` | Desk structure |
| `src/sanity/schemas/` | Document + object + section schemas |
| `src/sanity/queries/` | GROQ registry + fragments |
| `src/sanity/sections/registry.ts` | Frontend section allow-list |
| `src/sanity/fixtures/` | Explicit local-only fixtures |
| `src/types/content.ts` | Typed content contracts |

## How the frontend consumes content

1. Server components / route handlers call helpers in `src/sanity/lib/content.ts`.
2. Helpers use `sanityFetch` + queries from `src/sanity/queries`.
3. Results follow contracts in `src/types/content.ts`.
4. If Sanity is unconfigured, helpers return `null` — **no fake production fallback**.
5. Optional local fixtures require `MIRORI_USE_DEV_FIXTURES=true` in development only.

Do not put GROQ inside presentation components.

## Environment variables

Public (browser-safe):

- `NEXT_PUBLIC_SANITY_PROJECT_ID`
- `NEXT_PUBLIC_SANITY_DATASET`
- `NEXT_PUBLIC_SANITY_API_VERSION`

Server-only:

- `SANITY_API_READ_TOKEN` — drafts / presentation
- `SANITY_API_WRITE_TOKEN` — only if server writes are required
- `SANITY_REVALIDATE_SECRET` — webhook/revalidate + draft-mode auth

Never put tokens in `NEXT_PUBLIC_*`.

## Caching / revalidation

- Published fetches use `next.revalidate` (default 60s) + cache tags (`contentTags`)
- Preview fetches use `cache: "no-store"`
- Webhook → `POST /api/webhooks/sanity` → `POST /api/revalidate` (still `501` until credentials)

## Manual setup required

See [connect-sanity.md](./connect-sanity.md).

## Visual Editing / Presentation

- Presentation tool registered
- Draft-mode enable/disable routes implemented
- `defineLive` **not** wired (`src/sanity/live.ts`)

Wire and verify only after tokens exist.

## AI-assisted CMS content (future)

Drafts may be AI-generated for blogs, FAQs, SEO fields, and alt text. All AI drafts remain unpublished until an authorized Mirori user approves them (`aiGeneratedDraft` on blog posts).

## Architectural decisions

1. **Singletons over duplicate globals** — business info lives in `siteSettings`.
2. **Discriminated sections** — typed objects, not free-form keys.
3. **`mediaRef` wraps `r2Media`** — one frontend contract; Sanity assets for dev only.
4. **Weak references** for optional relations so deletes do not hard-break parents.
5. **No production fixture fallbacks** — unconfigured Sanity returns `null`.
6. **locationPage = service areas** — one document type for `/api/content/service-areas`.
