# SEO and AI readiness

## What is in place

| Item | Behaviour |
| --- | --- |
| Titles, descriptions | From Sanity, with safe defaults |
| Canonical addresses | The address the site really uses, without a redirect |
| Sharing image | The page's own image, then the default in Website settings, then a plain Mirori card |
| `sitemap.xml` | Every public page, including further policies. No drafts |
| `robots.txt` | Public pages and `/api/public/` open; Studio and other API addresses closed |
| `llms.txt` | Written from published Sanity content and refreshed after a publish |
| Preview protection | While `MIRORI_PREVIEW_MODE=true`, robots.txt blocks everything and every page says `noindex` |

`robots.txt` is a polite request, not a lock. Studio and private endpoints have their own protection.

`public/llms.txt` is an older hand-written copy. `next.config.ts` serves the generated version instead. The old file can be removed.

## AI crawlers

`robots.txt` names GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot and Google-Extended, along with Googlebot and Bingbot. All may read public pages. To refuse one, give it its own rule in `src/app/robots.ts`. GPTBot, ClaudeBot and Google-Extended concern AI training or grounding; this is the client's choice.

## Structured data

| Page | Types |
| --- | --- |
| Every page | Organization, WebSite |
| Service | Service, BreadcrumbList |
| Equipment item | Product, BreadcrumbList |
| Location | BreadcrumbList |
| Article | BlogPosting, BreadcrumbList |
| FAQ | FAQPage |
| About, Gallery, Equipment list | AboutPage or CollectionPage, BreadcrumbList |

- **Prices:** an Offer appears only for a published price. “Price on request” gives none. A price labelled “From…” is marked as a minimum.
- **Address:** LocalBusiness is used only when a real address is entered in Website settings.
- Ratings, reviews and stock are never stated.
- Text from Sanity is escaped, so it cannot break out of the data.

Valid data does not guarantee a special result in Google. Google decides that.

## Google Search Console

Do this **after** the client approves the launch and the domain points to the new site.

1. Open [Search Console](https://search.google.com/search-console) and choose **Add property**.
2. Best: **Domain**, `mirori.co.uk`, confirmed with a DNS record. Whoever manages the DNS adds it.
3. Otherwise: **URL prefix** → **HTML tag**. Copy only the `content` value into `GOOGLE_SITE_VERIFICATION` in Vercel, redeploy and click **Verify**. Keep the variable afterwards.
4. Open **Sitemaps** and submit `https://mirori.co.uk/sitemap.xml`.
5. After a few days, check **Pages** for errors and use **URL inspection** on the homepage and each service.

If WordPress is already in Search Console, keep using that property.

### Just before launch

- `NEXT_PUBLIC_SITE_URL` is the final domain.
- `MIRORI_PREVIEW_MODE` is removed, and the site is redeployed.
- `https://mirori.co.uk/robots.txt` no longer says `Disallow: /`.
- No page says `noindex`.
