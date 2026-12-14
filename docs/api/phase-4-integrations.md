# Phase 4 — Functional integrations

## Enquiry system

| Endpoint | Auth | Purpose |
| --- | --- | --- |
| `POST /api/enquiries` | Turnstile (when configured) + rate limit | Website contact form |
| `POST /api/integrations/enquiries` | Bearer `MIRORI_INTEGRATION_API_KEY` | Approved external systems |

Shared validation: `src/lib/validation/enquiry.ts`  
Delivery: `src/lib/enquiries/deliver.ts` (Resend email + optional webhook)

### Email (Resend)

Required:

- `RESEND_API_KEY` (or legacy `EMAIL_API_KEY`)
- `ENQUIRY_TO_EMAIL`
- `ENQUIRY_FROM_EMAIL` (must be a verified Resend sender)

Missing credentials → HTTP 503. Success is never simulated.

### Turnstile

- Widget: `NEXT_PUBLIC_TURNSTILE_SITE_KEY`
- Verify: `TURNSTILE_SECRET_KEY`
- Local development without keys: verification bypassed
- Production without secret: website enquiries fail closed (503)

### Rate limiting

- Shared: Upstash Redis REST (`UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`)
- Production without Upstash: fail closed (`rate_limit_unavailable`)
- Development without Upstash: process-local memory (not production-safe)

### Webhooks (`enquiry.created`)

Optional:

- `MIRORI_ENQUIRY_WEBHOOK_URL`
- `MIRORI_WEBHOOK_SECRET` → `X-Mirori-Signature: sha256=<hmac>`

Webhook failure after successful email does **not** fail the enquiry response.
Retries are single-attempt with timeout — durable queues are out of scope.

## Public JSON APIs

| Method | Path | Auth |
| --- | --- | --- |
| GET | `/api/content/services` | None |
| GET | `/api/content/equipment` | None |
| GET | `/api/content/pricing` | None |
| GET | `/api/content/faqs` | None |
| GET | `/api/content/service-areas` | None |
| GET | `/api/health` | None |
| GET | `/api/openapi` | None |

Published Sanity content only. Cache-Control: `public, s-maxage=300, stale-while-revalidate=86400`.

## Sanity revalidation

| Endpoint | Secret |
| --- | --- |
| `POST /api/webhooks/sanity` | `SANITY_REVALIDATE_SECRET` |
| `POST /api/revalidate` | same |

Configure a Sanity webhook on publish with the secret as query param or bearer token.

## OpenAPI

Source: `openapi/openapi.yaml`  
Served at: `GET /api/openapi`

## Client actions still required

1. Resend account + verified from-domain + recipient email
2. Turnstile site/secret keys
3. Upstash Redis for production rate limits
4. GA4 measurement ID
5. WhatsApp / telephone numbers in Sanity site settings
6. Optional webhook destination + signing secret
7. Integration API key policy / rotation
8. Google Search Console sitemap submission after production URL is live
