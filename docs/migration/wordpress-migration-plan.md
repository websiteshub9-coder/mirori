# WordPress migration plan

## Critical constraints

- Existing live site: https://www.mirori.co.uk/
- **Do not** modify WordPress, its database, DNS, or nameservers during foundation work
- New site is developed independently
- URL reconciliation happens in a dedicated migration phase

## Later-phase checklist (not started)

1. Crawl and inventory all public WordPress URLs
2. Map each URL to proposed Next.js routes (`src/config/routes.ts`)
3. Identify redirects for retired/changed paths
4. Export/migrate content into Sanity (text, FAQs, blog, etc.)
5. Move approved media into Cloudflare R2 with licence metadata
6. Parallel run on preview URL
7. Client UAT
8. DNS cutover only after explicit approval
9. Post-cutover monitoring (Search Console, 404s, redirects)

## Proposed routes (not final)

See `src/config/routes.ts`. Treat as a working plan until WordPress audit completes.
