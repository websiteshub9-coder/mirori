# Cloudflare R2 media architecture

## Status

**Documented and bounded in Phase 1.** No R2 credentials required yet. Upload signing route returns `501`.

## Responsibilities

| System | Role |
| --- | --- |
| Vercel / Next.js | Validate uploads, issue short-lived presigned URLs, protect delete/replace |
| Sanity | Media UI + metadata (`r2Media`) |
| Cloudflare R2 | Binary object storage |
| Cloudflare CDN | Public delivery / caching via `media.mirori.co.uk` |

## Why not Sanity asset storage

Mirori requires R2 as the primary object store for website images and videos, with licence/source tracking and a dedicated media domain. Sanity stores **references and metadata**, not the primary binaries.

## Object key convention

Prefixes:

```
brand/
hero/
services/360/
services/ai-booth/
services/weddings/
services/equipment/
equipment/
gallery/
team/
videos/
social/
```

Unique keys (implemented helper): `{prefix}{yyyy}/{mm}/{uuid}-{sanitized-filename}`

## Upload workflow (planned)

1. Editor selects/drags media in Sanity Studio (custom uploader)
2. Studio requests `POST /api/media/upload-url`
3. Server validates type, size, auth
4. Server returns short-lived presigned PUT URL + object key
5. Browser uploads **directly** to R2
6. Sanity document stores `objectKey`, `publicUrl`, metadata
7. Website reads published references from Sanity

Do not proxy large binaries through Vercel.

## Metadata model

See `src/lib/media/types.ts` and Sanity `r2Media` object:

object key, public URL, media type, filename, MIME, size, dimensions, duration, alt, caption, category, upload date, source URL, licence, attribution, approval status.

## Image optimization

- Prefer Cloudflare image transformations for R2-hosted images where appropriate
- Support WebP/AVIF and responsive sizes
- Respect free transformation limits; fall back to originals
- Avoid double optimization (Vercel Image Optimization + Cloudflare) for the same R2 asset
- `next/image` remains appropriate for local/static assets

## Video

- Store compressed MP4/WebM in R2
- Poster images, lazy loading, muted previews as needed
- No Cloudflare Stream / transcoding platform in initial scope

## Security

- R2 secrets are server-only (`R2_*`, never `NEXT_PUBLIC_`)
- Short-lived presigned URLs
- MIME + extension agreement checks (`src/lib/media/validation.ts`)
- Size limits
- Unique keys (no overwrite-by-default)
- CORS restricted to Studio / site origins
- No arbitrary public uploads

## Free allowance awareness

R2 Standard free tier (as of planning): storage/request allowances with free egress. Monitor usage; do not silently enable paid plans. Document overage handling with the client before exceeding free limits.

## Custom domain

Planned: `media.mirori.co.uk`

**Do not modify production DNS in Phase 1.** Configure only after DNS audit and client approval.

## Phase boundary

Phase 1: docs, env conventions, types, validation helpers, API stub.

Later media phase: connect Cloudflare account, create bucket, CORS, custom domain, Studio uploader, end-to-end tests.
