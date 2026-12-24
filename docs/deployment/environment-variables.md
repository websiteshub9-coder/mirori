# Environment variables

Names come from `.env.example`. Local values go in `.env.local`, which is never committed. Live values go in **Vercel → Project → Settings → Environment Variables**.

- **Public** values are visible to every visitor. They all start with `NEXT_PUBLIC_`.
- **Secret** values must never start with `NEXT_PUBLIC_`, and must never be pasted into a chat, an email or a ticket.
- Every change needs a **redeploy** before it takes effect. Public values are built into the pages, so for them a full new build is required.

## Needed for the live website

| Name | What it does | Type | Where to get it | Vercel environments |
| --- | --- | --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Address used in Google, the sitemap and sharing links | Public | The site's own address, e.g. `https://mirori.co.uk` | Production, Preview |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Which Sanity project to read | Public | Sanity Manage | All |
| `NEXT_PUBLIC_SANITY_DATASET` | Which dataset to read (`production`) | Public | Sanity Manage | All |
| `NEXT_PUBLIC_SANITY_API_VERSION` | Fixed Sanity API date | Public | Keep the value in `.env.example` | All |
| `SANITY_API_READ_TOKEN` | Shows drafts in the Studio preview | **Secret** | Sanity Manage → API → Tokens (Viewer) | All |
| `SANITY_REVALIDATE_SECRET` | Lets Sanity refresh the website after a publish | **Secret** | A long random value, the same in Vercel and Sanity | Production |
| `RESEND_API_KEY` | Sends enquiry emails | **Secret** | Resend → API Keys | Production |
| `ENQUIRY_TO_EMAIL` | Inbox that receives enquiries | Private | Chosen by the client | Production |
| `ENQUIRY_FROM_EMAIL` | Sender; must be on the verified `mirori.co.uk` domain | Private | Resend → Domains | Production |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Shows the spam check | Public | Cloudflare → Turnstile | Production, Preview |
| `TURNSTILE_SECRET_KEY` | Checks the spam check on the server | **Secret** | Cloudflare → Turnstile | Production, Preview |

## Launch switches

| Name | What it does | Type |
| --- | --- | --- |
| `MIRORI_PREVIEW_MODE` | `true` hides the site from search engines, keeps Google Analytics off and stops social events. Remove it only when the client approves the launch | Private |

## Optional

| Name | What it does | Type | Where to get it |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Turns on Google Analytics 4. See `docs/analytics/google-analytics-and-cookie-consent.md` | Public, not a secret | Google Analytics → Admin → Data streams (`G-…`) |
| `MIRORI_ANALYTICS_IN_PREVIEW` | `true` also runs Analytics on previews and on your computer. For testing only | Private | – |
| `GOOGLE_SITE_VERIFICATION` | Proves ownership to Google Search Console | Private, but shown in the page | Search Console → HTML tag → the `content` value |
| `RESEND_REPLY_TO_EMAIL` | Reply address on the customer's confirmation. Default: `ENQUIRY_TO_EMAIL` | Private | Chosen by the client |
| `MIRORI_ENQUIRY_WEBHOOK_URL` | Sends new enquiries to Zapier, Make, n8n or a CRM | **Secret** | The receiving tool |
| `MIRORI_ENQUIRY_WEBHOOK_FIELDS` | Extra enquiry fields to send, e.g. `message,eventLocation` | Private | See `docs/integrations/webhooks.md` |
| `MIRORI_CONTENT_WEBHOOK_URL` | Announces new articles and photos to an automation tool | **Secret** | The receiving tool |
| `MIRORI_WEBHOOK_SECRET` | Signs both webhooks. Required with either address | **Secret** | A long random value |
| `MIRORI_INTEGRATION_API_KEY` | Lets an approved system send enquiries. At least 32 characters | **Secret** | A long random value |
| `MIRORI_INTEGRATION_API_KEY_PREVIOUS` | The old key while you change to a new one | **Secret** | – |
| `MIRORI_RATE_LIMIT_URL` | Shared counter. Required in production for the integration API | **Secret** | See `docs/integrations/webhooks.md` |
| `MIRORI_RATE_LIMIT_TOKEN` | Password for that counter | **Secret** | The counter service |
| `NEXT_PUBLIC_MIRORI_AI_DRAFTS` | `true` shows “Write with AI” in Studio. Uses the Sanity plan's AI credits | Public | – |

## Development only

| Name | What it does | Type |
| --- | --- | --- |
| `SANITY_API_WRITE_TOKEN` | Setup scripts. The website never uses it, so it is not needed in Vercel | **Secret** |
| `MIRORI_USE_DEV_FIXTURES` | Shows demo content on your computer without Sanity | Private |

## Not in use

`R2_*`, `NEXT_PUBLIC_R2_PUBLIC_HOSTNAME`: reserved for older media storage. Leave them empty.

Older names still work: `EMAIL_API_KEY`, `RESEND_FROM_EMAIL`, `ENQUIRY_API_KEY`, `WEBHOOK_SECRET`.

To make a random value: `openssl rand -hex 32`
