# Technical decisions

## Why Next.js + Vercel

- One full-stack codebase for UI, SSR, APIs, and Studio hosting
- App Router + React Server Components match CMS-driven content sites
- Preview deployments support safe iteration before DNS cutover
- Avoids operating a separate backend fleet for a content/marketing site

## Why no separate backend

All server work fits Vercel Functions (Route Handlers / Server Actions):

- Enquiry validation and notifications
- Presigned R2 upload URL issuance
- Webhook receivers and revalidation
- Public read-only content JSON

A separate Express/FastAPI service would add deploy surface without clear benefit at this stage.

## Why Sanity

- Client-editable structured content without code deploys
- Draft/publish workflows
- Presentation / Visual Editing path via `next-sanity`
- Fits CMS-first Mirori requirement

### Phase 2A content architecture decisions

- **Singletons** for settings/nav/footer/homepage/about/contact with fixed IDs
- **Discriminated homepage sections** (typed objects + frontend registry) instead of free-form section keys
- **`mediaRef`** wraps `r2Media` (production) or Sanity assets (development only) — one frontend contract
- **Business info** lives in `siteSettings` only (no duplicate businessInformation document)
- **`locationPage`** is the service-areas content type (no parallel schema)
- **No silent production fixtures** when Sanity is unconfigured

## Why Cloudflare R2 (not Sanity assets as primary)

- Approved object storage for images/videos
- Public media domain + CDN caching
- Direct browser uploads via short-lived signed URLs (no large Vercel proxy)
- Licence/source metadata retained in Sanity references

Sanity’s default asset store is **not** the primary media pipeline.

## Why pnpm

- Fast, disk-efficient installs
- Required by project convention

## Why Vitest (not Jest)

- Lightweight, Vite-native, fast unit tests for utilities
- Playwright reserved for later E2E phases

## Runtime choice

With Next.js 16 `cacheComponents`, the Node.js runtime is the default and the `runtime` route segment config is not allowed (including `runtime = "nodejs"`). Edge runtime is not used. Document this when adding new Route Handlers.

## Dependency rationale (installed)

| Package | Why |
| --- | --- |
| `next`, `react`, `react-dom` | Application framework |
| `sanity`, `next-sanity`, `@sanity/image-url`, `@sanity/vision`, `styled-components` | CMS + Studio |
| `zod` | Shared validation |
| `vitest`, Testing Library, `jsdom` | Unit/component test foundation |
| `prettier` (+ Tailwind plugin) | Formatting consistency |

Not installed in Phase 1 (intentionally):

- `@aws-sdk/client-s3` — add when implementing presigned uploads
- Redis/KV clients — not used; Turnstile and a honeypot protect the enquiry form
- Email SDKs — add after provider approval
