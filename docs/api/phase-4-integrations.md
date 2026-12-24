> Partly out of date. Current: [openapi.yaml](./openapi.yaml), [webhooks.md](../integrations/webhooks.md) and [environment-variables.md](../deployment/environment-variables.md).

# Phase 4 — Functional integrations

## Enquiry system

| Endpoint | Auth | Purpose |
| --- | --- | --- |
| `POST /api/enquiries` | Turnstile + honeypot | Website contact form |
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
- Free plan. Every website enquiry is checked with Siteverify; there is no bypass
- Missing or rejected secret, or Cloudflare unreachable: refused with 503
- Missing, expired or reused token: refused with 403, and the form loads a fresh check
- Cloudflare's test keys work in local development and are refused in production

### Honeypot

- Hidden `website` field. A filled value is refused with 400 and nothing is sent

### Submission cooldown

- Website: 30 seconds between sent enquiries per IP. Integration API: 30 per 15 minutes
- Kept in memory by each server instance and lost on restart, so it is a courtesy limit
  and **not** production-grade rate limiting. Failed sends do not count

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
3. GA4 measurement ID
4. WhatsApp / telephone numbers in Sanity site settings
5. Optional webhook destination + signing secret
6. Integration API key policy / rotation
7. Google Search Console sitemap submission after production URL is live
