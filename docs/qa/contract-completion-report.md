# Contract completion report

**Date:** 24 December 2026. **Base:** `ebcd578`, plus the 28 QA fixes, plus the work described here.

**Nothing described here is live.** Nothing has been committed, pushed or deployed. No email was sent, no Sanity content was changed, and no Vercel, Cloudflare, DNS or WordPress setting was touched.

## Summary

The code for the agreed scope is written and passes its local checks, with one exception: `offer.published`, because the website has no offers to publish. Most items cannot be called complete until they are deployed and checked live, or until the client supplies an account, a decision or content.

Problems found and fixed in code that already existed:

1. **Google Analytics would have recorded nothing.** The website queued its commands in a form Google's script ignores.
2. **Legal pages dropped formatting.** Headings, lists and links written in Sanity were shown as plain paragraphs.
3. **Outgoing enquiry webhooks could be sent unsigned** and included every field a customer entered.
4. **Structured data described “Price on request” as an offer**, and services as in stock.
5. **The homepage form ignored its title and text from Sanity** and showed built-in copies.
6. **The older FAQ endpoint returns no answer text** for answers with formatting. The new endpoint does.

## Status by requirement

| Contract requirement | Existing implementation | New work | Tests | External configuration | Final status |
| --- | --- | --- | --- | --- | --- |
| QA fixes (28 files) | Done earlier, not deployed | Kept and checked again on Node 26 | 438 earlier tests, build, layout, redirects | Commit and deploy | IMPLEMENTED — LIVE VERIFICATION PENDING |
| Google Analytics 4 | Loader that did not work | Rebuilt; 16 events; one variable to switch on | Unit tests and a real browser with Google simulated | Measurement ID | BLOCKED — CLIENT CONFIGURATION |
| Cookie consent | Banner and stored choice | Consent Mode v2 (basic), withdrawal, cookie removal, yearly renewal | Unit tests and a real browser | None | IMPLEMENTED — LIVE VERIFICATION PENDING |
| Cookie banner text in Sanity | 6 text fields, two of them ignored | All texts editable; wording never resets choices | Unit and publish tests | None | IMPLEMENTED — LIVE VERIFICATION PENDING |
| Legal pages in Sanity | Privacy and Cookie pages, plain text only | Formatting, introduction, any further policy at `/legal/…` | Unit and publish tests, drafts hidden | None | IMPLEMENTED — LIVE VERIFICATION PENDING |
| Approved legal wording | Draft text | None. Not written by a developer | – | Legal review | CLIENT APPROVAL REQUIRED |
| Google Search Console | Sitemap and robots | Verification tag from one variable; instructions | Tag tested | Client's Google account, after launch | BLOCKED — CLIENT CONFIGURATION |
| WordPress redirects | Three redirects | One-step version for Vercel; old booth page checked; mapping document | Unit and server tests | One-step behaviour only visible on Vercel; full address export | IMPLEMENTED — LIVE VERIFICATION PENDING |
| Metadata and sharing images | In place | Default sharing card; every page has an image | Server test | Client's own image is preferred | IMPLEMENTED — LIVE VERIFICATION PENDING |
| robots.txt, sitemap | In place | AI crawlers named; public API open; further policies listed | Every sitemap address answered 200 | None | IMPLEMENTED — LIVE VERIFICATION PENDING |
| llms.txt | Hand-written file | Generated from Sanity and refreshed on publish | Unit and publish tests | None | IMPLEMENTED — LIVE VERIFICATION PENDING |
| Structured data | In place | Escaping, location breadcrumbs, no false offers, one organisation ID | Unit tests; no duplicates on 8 page types | Address needed for LocalBusiness | IMPLEMENTED — LIVE VERIFICATION PENDING |
| Public JSON API | Older unversioned endpoints | `/api/public/v1`: services, equipment, locations, faqs, business | Unit and server tests; drafts and private fields absent | None | IMPLEMENTED — LIVE VERIFICATION PENDING |
| Website enquiry form and API | Working, protected by Turnstile | Real size limit; no waiting for integrations | Unit and server tests with email and Turnstile simulated | One approved live enquiry | IMPLEMENTED — LIVE VERIFICATION PENDING |
| External enquiry API and keys | One key | Key rotation, 401/403/429, minimum length, closed without a limiter | Unit and server tests | Key and rate limiter | BLOCKED — CLIENT CONFIGURATION |
| Shared rate limiting | In-memory pause only | Adapter and documented contract. **No service included** | Unit tests | A service, possibly paid | BLOCKED — CLIENT CONFIGURATION |
| Outgoing enquiry webhook | Unsigned, sent during the request | HMAC, timestamp, version, event ID, retry, fewer fields, safe logs | Unit and server tests with a simulated receiver | Address and secret | BLOCKED — CLIENT CONFIGURATION |
| Sanity publish refresh | In place | Dataset check; new pages and API included | Simulated publish of 23 documents: 0 failures | Webhook settings never seen | IMPLEMENTED — LIVE VERIFICATION PENDING |
| `blog.published`, `gallery.published` | None | First publish and later approval | Unit tests; `blog.published` also on a running server | Address, secret, longer projection | BLOCKED — CLIENT CONFIGURATION |
| `offer.published` | None | None. No offer content exists on the website | – | Decide whether offers are wanted | NOT IMPLEMENTED |
| OpenAPI document | Older version | Rewritten; served at `/api/openapi` | Valid (Redocly); endpoint check | None | IMPLEMENTED — LIVE VERIFICATION PENDING |
| Sanity API documentation | None | `docs/api/sanity-content-api.md` | Five example queries ran on the live project; the blog query has nothing to return yet | None | COMPLETE — IMPLEMENTED AND VERIFIED (as a document) |
| AI-assisted drafts | A checkbox only | “Write with AI” in Studio; drafts only; off by default | Unit tests with Sanity simulated. **Never run against Sanity** | Approval to use AI credits, then a trial | CLIENT APPROVAL REQUIRED |
| Editable website content | Most pages | Homepage form, WhatsApp box, banner, policies | Unit and server tests | None | IMPLEMENTED — LIVE VERIFICATION PENDING |
| Client guide | In place | Extended to 16 sections | Read through, not tried by the client | None | COMPLETE — IMPLEMENTED AND VERIFIED (as a document) |
| Tutorial videos and handover call | None | Plan only | – | Record and hold them | NOT IMPLEMENTED |

## 1. Code

See the table. Short fixed labels such as “Specifications”, “Overview” and “Showing all photos” remain in the code, along with form labels and error messages. They are part of the interface, not content.

## 2. Local checks and results

All on Node 26.15.1, the version the project asks for, unless noted.

| Check | Result |
| --- | --- |
| Baseline: 28 fixes only | Lint, types, 438 tests and build pass |
| ESLint, TypeScript | No errors |
| Automated tests | 519 of 519 pass, in 53 files |
| Production build | Passes |
| Running server with simulated services | 0 failures: APIs, llms.txt, robots, sitemap, policies, publishing, enquiry, webhooks, structured data, consent, analytics |
| The same in client preview mode | 0 failures. Analytics and social events stay off |
| Simulated publish of every content type | 0 failures |
| Layout shift, 8 page types | 0 on mobile; 0 on desktop, homepage 0.013 |
| Sideways scrolling, 12 pages at 9 widths | 108 of 108 clean, no script errors |
| Secret names in browser files | None |
| New packages | None |

Existing tests changed because the behaviour was deliberately made stricter: offers, webhook signing, key length, analytics event names and redirecting addresses.

## 3. Live checks

None for this work. The last live audit is `docs/qa/live-vercel-production-qa-report.md`. After deployment, check:

- layout shift with PageSpeed Insights on the homepage and the 360 page;
- `curl -sI` on the three old addresses: one 308 each;
- `/llms.txt`, `/api/public/v1/services`, `/sitemap.xml`, `/robots.txt`;
- consent and, with a Measurement ID, Realtime in Google Analytics;
- one published test article and one test enquiry, both with approval.

## 4. External services

| Service | Proven | Not proven |
| --- | --- | --- |
| Sanity | Live site reads published content | Publish through the live webhook; AI drafts; new fields in the live Studio |
| Resend | Works in simulated tests | Any real email |
| Turnstile | Live: refuses missing and fake tokens | A real visitor's pass |
| Google Analytics, Search Console | – | Everything |
| Zapier, Make, n8n, CRM | – | Everything; no address exists |

## 5. Client actions

1. Replace or remove the five demo reviews before launch.
2. Legal review of the Privacy Policy.
3. Legal review of the Cookie Policy. It must name Google Analytics if that is used.
4. Replace or re-caption six gallery photos.
5. Rewrite the Reviews and Blog introductions, which contain internal notes.
6. Give the photo “Portrait Image” a proper title and description.
7. Supply a sharing image and a browser icon.
8. Supply the business email and address if they should be public.
9. Supply a genuine article, or hide the Blog link.
10. Approve one test email and one test article.
11. **New:** supply starting prices. Every service and item is “Price on request”, so no price can be shown to visitors, Google or AI assistants.
12. **New:** decide about the Magic Mirror, Enclosed, Vintage Studio and Branded Corporate booths. The old site describes them; the new one only lists them in the enquiry form.
13. **New:** Google Analytics Measurement ID and Search Console access.
14. **New:** decide whether to use AI drafts, an enquiry webhook, social automation and offers.
15. Decide whether the GitHub repository should stay public.

## Environment variables

Full list: `docs/deployment/environment-variables.md`. All new ones are optional: `GOOGLE_SITE_VERIFICATION`, `MIRORI_ANALYTICS_IN_PREVIEW`, `MIRORI_ENQUIRY_WEBHOOK_FIELDS`, `MIRORI_CONTENT_WEBHOOK_URL`, `MIRORI_INTEGRATION_API_KEY_PREVIOUS`, `MIRORI_RATE_LIMIT_URL`, `MIRORI_RATE_LIMIT_TOKEN`, `NEXT_PUBLIC_MIRORI_AI_DRAFTS`.

**Changed behaviour:** `MIRORI_WEBHOOK_SECRET` is now required for outgoing webhooks, and `MIRORI_INTEGRATION_API_KEY` needs at least 32 characters. The live health check showed neither integration in use.

## Possible costs

No paid service was added. These could cost money if chosen: Sanity AI credits beyond the plan's allowance, a rate limiter service, and paid plans of Zapier, Make or similar.

## Known limits

- The first request for an address that does not exist can answer 200 with `noindex` before later ones answer 404. The live version does this too. Low priority.
- Outgoing webhooks are tried twice, not queued. The enquiry email is the record.
- An article dated in the future is announced when published, not on its date.
- Turquoise text on white is still too light for accessibility rules in several places. This needs a design decision. The cookie links were corrected.
- `public/llms.txt` is no longer served. It was kept because nothing is deleted without permission.
- No physical phone, Safari or Firefox was used.

## Files

This work: 107 files, 39 new and 68 changed. None deleted. 13 of the changed files (marked *) are also in the 28-file QA set.

### New

```
docs/analytics/google-analytics-and-cookie-consent.md
docs/api/openapi.yaml
docs/api/sanity-content-api.md
docs/handover/tutorials-and-handover-plan.md
docs/integrations/webhooks.md
docs/qa/contract-completion-report.md
docs/seo/seo-and-ai-readiness.md
docs/seo/wordpress-redirect-mapping.md
public/images/brand/mirori-social-card.png
src/__tests__/ai-draft.test.tsx
src/__tests__/analytics-tracking.test.tsx
src/__tests__/cms-legal-seo.test.tsx
src/__tests__/content-published.test.ts
src/__tests__/integration-security.test.ts
src/__tests__/public-api-v1.test.ts
src/app/(website)/legal/[slug]/page.tsx
src/app/api/public/llms/route.ts
src/app/api/public/v1/business/route.ts
src/app/api/public/v1/equipment/route.ts
src/app/api/public/v1/faqs/route.ts
src/app/api/public/v1/locations/route.ts
src/app/api/public/v1/services/route.ts
src/components/seo/json-ld.tsx
src/features/legal/legal-paths.ts
src/lib/analytics/interactions.ts
src/lib/api/public-v1-content.ts
src/lib/api/public-v1.ts
src/lib/api/read-body.ts
src/lib/security/persistent-rate-limit.ts
src/lib/seo/breadcrumb-json-ld.ts
src/lib/seo/llms-txt.ts
src/lib/seo/offer-json-ld.ts
src/lib/webhooks/after-response.ts
src/lib/webhooks/content-published.ts
src/lib/webhooks/deliver.ts
src/sanity/lib/ai-draft.ts
src/sanity/plugins/ai-draft.module.css
src/sanity/plugins/ai-draft.tsx
src/sanity/schemas/objects/whatsappPopup.ts
```

### Changed

```
.env.example
docs/VERCEL_DEPLOYMENT.md
docs/api/api-architecture.md
docs/api/phase-4-integrations.md
docs/cms/client-editing-guide.md
docs/cms/connect-sanity.md
docs/deployment/environment-variables.md
docs/seo/phase-4-seo-and-ai.md
next.config.ts *
openapi/openapi.yaml
sanity.config.ts
src/__tests__/analytics-consent.test.ts
src/__tests__/enquiry-api.test.ts
src/__tests__/equipment-about-pages.test.tsx
src/__tests__/equipment-catalogue.test.ts
src/__tests__/live-qa-fixes.test.tsx *
src/__tests__/service-pages.test.ts
src/__tests__/webhooks-dispatch.test.ts
src/app/(website)/equipment/page.tsx *
src/app/(website)/gallery/page.tsx
src/app/(website)/layout.tsx *
src/app/(website)/locations/[slug]/page.tsx
src/app/api/health/route.ts
src/app/api/integrations/enquiries/route.ts
src/app/api/webhooks/sanity/route.ts
src/app/layout.tsx
src/app/robots.ts
src/app/sitemap.ts *
src/components/consent/cookie-consent-banner.tsx *
src/components/contact/tracked-tel-link.tsx
src/components/contact/tracked-whatsapp-link.tsx
src/components/contact/whatsapp-float.tsx *
src/components/layout/site-footer.tsx *
src/components/seo/site-json-ld.tsx
src/features/about/templates/about-page-template.tsx
src/features/blog/templates/blog-article-template.tsx *
src/features/contact/components/contact-enquiry-form.tsx *
src/features/contact/components/enquiry-form.tsx *
src/features/equipment/lib/equipment-json-ld.ts *
src/features/equipment/templates/equipment-detail-template.tsx
src/features/faq/templates/faq-page-template.tsx
src/features/gallery/components/gallery-lightbox.tsx
src/features/homepage/sections/enquiry-section.tsx
src/features/legal/load-legal.ts
src/features/legal/templates/legal-page-template.tsx
src/features/services/lib/service-json-ld.ts *
src/features/services/templates/service-experience-template.tsx
src/features/services/templates/service-page-template.tsx
src/lib/analytics/consent.ts
src/lib/analytics/events.ts
src/lib/analytics/ga4.tsx
src/lib/analytics/index.ts
src/lib/analytics/use-consent.ts
src/lib/enquiries/deliver.ts
src/lib/enquiries/handle-enquiry-request.ts
src/lib/sanity/revalidate-map.ts
src/lib/security/integration-key.ts
src/lib/seo/organization-json-ld.ts
src/lib/seo/site-metadata.ts
src/lib/webhooks/dispatch.ts
src/sanity/queries/index.ts
src/sanity/schemas/documents/legalPage.ts
src/sanity/schemas/documents/siteSettings.ts
src/sanity/schemas/index.ts
src/sanity/schemas/objects/cookieConsent.ts
src/sanity/schemas/sections/enquirySection.ts
src/types/content.ts
vercel.json
```

Five files that differ only in line endings are not part of this work: `pnpm-workspace.yaml`, `scripts/media-seed/service-photography.manifest.mjs`, and the blog index, locations and reviews templates. The other two of the original seven (the FAQ and service page templates) now contain real changes.
