> Replaced by [seo-and-ai-readiness.md](./seo-and-ai-readiness.md). Kept for history.

# Phase 4 — Technical SEO & AI readiness

## Metadata

Page metadata is built via `src/lib/seo/metadata.ts` with Sanity `seo` objects when present.

## Sitemap & robots

- `src/app/sitemap.ts` — public indexable routes only
- `src/app/robots.ts` — allows public pages; disallows `/studio` and `/api/`

Submit the sitemap in Google Search Console after the production domain is connected.

## Structured data

- Sitewide Organization (+ LocalBusiness only when an approved address exists) and WebSite
- Service, Product/equipment, FAQPage, BlogPosting where page content supports it
- No fabricated AggregateRating, prices, or offices

## llms.txt

Static file: `public/llms.txt`  
Keep aligned with public routes and `/api/content/*` contracts.

## AI boundaries (this phase)

Included: semantic HTML, structured data, public JSON APIs, OpenAPI, llms.txt  
Excluded: chatbot, booking agent, MCP server, autonomous publishing
