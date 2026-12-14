# Folder structure

## Implemented layout

```
mirori-website/
├── docs/                     # Architecture, CMS, API, media, deployment
├── openapi/                  # OpenAPI skeleton
├── public/                   # Static assets, llms.txt
├── scripts/                  # Future operational scripts
├── src/
│   ├── app/
│   │   ├── (website)/        # Public site layout + shell page
│   │   ├── studio/           # Embedded Sanity Studio
│   │   ├── api/              # Route Handlers
│   │   ├── layout.tsx
│   │   ├── globals.css
│   │   ├── not-found.tsx
│   │   ├── robots.ts
│   │   └── sitemap.ts
│   ├── components/           # UI building blocks by concern
│   ├── features/             # Domain feature modules (ready for growth)
│   ├── sanity/               # Client, schemas, queries, Studio helpers
│   ├── lib/                  # Shared server utilities
│   ├── config/               # Site/routes/brand config
│   ├── types/
│   └── __tests__/
├── sanity.config.ts
├── sanity.cli.ts
├── next.config.ts
├── vitest.config.ts
└── .env.example
```

## Structural deviations from the original proposal

1. **`src/proxy.ts` instead of `middleware.ts`**  
   Next.js 16 deprecates `middleware` in favour of `proxy`. Phase 1 does not ship a proxy file yet; add `src/proxy.ts` when request-boundary logic is needed.

2. **Feature folders are prepared, not densely populated**  
   Empty feature directories exist as intentional boundaries. Code is added when a feature is implemented — no meaningless placeholder modules.

3. **R2 media helpers live under `src/lib/media/`**  
   Keeps storage concerns separate from Sanity schemas (`r2Media` object) and API routes (`/api/media/upload-url`).

4. **Media architecture docs under `docs/media/`**  
   Added because R2 is a first-class infrastructure dependency.
