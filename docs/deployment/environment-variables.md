# Environment variables

Source of truth for names: `.env.example`

## Required now (local shell)

None strictly required to run the foundation shell or CMS-backed pages with fixtures. Studio and draft preview require Sanity env vars — see `docs/cms/connect-sanity.md`.

Optional content flags:

| Name | Purpose |
| --- | --- |
| `MIRORI_PREVIEW_MODE` | Server-only. Explicitly opt into demonstration fixtures on Vercel without Sanity (`true`). Never `NEXT_PUBLIC_`. See `docs/VERCEL_DEPLOYMENT.md`. |
| `MIRORI_USE_DEV_FIXTURES` | Local-only. Isolated CMS fixtures for UI work (`true` + `NODE_ENV=development` only). Insufficient alone on Vercel. |

## Public variables

| Name | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical site origin |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Sanity project |
| `NEXT_PUBLIC_SANITY_DATASET` | Sanity dataset |
| `NEXT_PUBLIC_SANITY_API_VERSION` | GROQ API version |
| `NEXT_PUBLIC_R2_PUBLIC_HOSTNAME` | Hostname for `next/image` remotePatterns |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Cloudflare Turnstile site key |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | GA4 measurement ID (consent-gated) |

## Server-only variables

| Name | Purpose |
| --- | --- |
| `SANITY_API_READ_TOKEN` | Drafts / presentation |
| `SANITY_API_WRITE_TOKEN` | Server writes (if ever needed) |
| `SANITY_REVALIDATE_SECRET` | Revalidation + draft-mode enable secret |
| `R2_*` | Cloudflare R2 media (later phase) |
| `RESEND_API_KEY` | Resend email API key (`EMAIL_API_KEY` legacy alias) |
| `ENQUIRY_TO_EMAIL` | Business enquiry inbox |
| `ENQUIRY_FROM_EMAIL` | Verified sender address |
| `MIRORI_INTEGRATION_API_KEY` | External enquiry API (`ENQUIRY_API_KEY` legacy alias) |
| `TURNSTILE_SECRET_KEY` | Turnstile server verification |
| `UPSTASH_REDIS_REST_URL` | Shared rate limiting |
| `UPSTASH_REDIS_REST_TOKEN` | Shared rate limiting |
| `MIRORI_ENQUIRY_WEBHOOK_URL` | Optional enquiry webhook destination |
| `MIRORI_WEBHOOK_SECRET` | Webhook HMAC secret (`WEBHOOK_SECRET` legacy alias) |

## Security rules

- Never commit `.env.local`
- Never log secrets or personal enquiry payloads
- Never prefix private keys with `NEXT_PUBLIC_`
- Production enquiry endpoints fail closed when email or shared rate limiting is missing
- Turnstile is bypassed only in non-production when keys are unset

## GA4 DebugView

1. Set `NEXT_PUBLIC_GA_MEASUREMENT_ID`
2. Accept analytics cookies in the banner
3. Open GA4 Admin → DebugView (or use the Google Analytics Debugger extension)
4. Confirm `page_view`, `enquiry_submit_success`, `whatsapp_click`, and `telephone_click` without PII parameters
