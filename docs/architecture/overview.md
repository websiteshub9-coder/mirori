# Architecture overview

## Status

**Phase 1 — foundation implemented.** Marketing pages and live integrations are planned, not shipped.

## System diagram

```
Browser
  │
  ▼
Vercel (Next.js App Router)
  ├── React Server Components (default)
  ├── Route Handlers / Server Actions (Node.js runtime)
  ├── Sanity Studio at /studio
  └── Presigned upload signing (future) ──► Cloudflare R2
                                              │
                                              ▼
                                         media.mirori.co.uk (CDN)
  ▲
  │
Sanity.io (content + media metadata references)
```

## Responsibilities

| Layer | Owns |
| --- | --- |
| Next.js on Vercel | UI, SSR, APIs, Studio host, upload signing, validation |
| Sanity | Structured content, drafts/publish, media metadata |
| Cloudflare R2 + CDN | Image/video binaries and public media delivery |

## Non-goals (explicit)

- No Express / FastAPI / standalone Node server
- No PostgreSQL / MongoDB in Phase 1
- No WordPress changes
- No production DNS changes
- No Sanity CDN as primary media storage

## Server-first defaults

- Prefer Server Components
- Keep secrets server-side
- Use Node.js runtime for Route Handlers unless Edge is clearly justified
- Client Components only for interactivity (Studio, forms, etc.)
