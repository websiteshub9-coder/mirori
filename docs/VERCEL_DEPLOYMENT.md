# Mirori — Vercel deployment & client preview

This guide prepares the first **public Vercel deployment** so the client can review the approved Mirori website experience while Sanity, Resend, Cloudflare R2 and analytics are connected later.

**Out of scope:** DNS cutover, WordPress changes, paid plans, fake credentials, real content migration.

---

## 1. Architecture overview

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 App Router (`src/app`) |
| UI | React 19 + Tailwind CSS 4 |
| CMS | Sanity (published content in production) |
| Media (planned) | Cloudflare R2 |
| Email (planned) | Resend |
| Hosting | Vercel (Hobby is fine for this preview) |
| Package manager | pnpm `10.28.0` (`packageManager` field) |
| Node | `>=20.9.0` |

Content path:

1. Page loaders call Sanity when `NEXT_PUBLIC_SANITY_PROJECT_ID` is set.
2. If Sanity returns nothing **and** preview/fixtures are enabled, loaders reuse `src/sanity/fixtures/development.ts`.
3. If Sanity is missing **and** preview is off, pages show controlled empty/fallback UI — they do not crash and do not invent live inventory.

---

## 2. Preview-mode configuration

### Flag

| Name | Value | Scope |
| --- | --- | --- |
| `MIRORI_PREVIEW_MODE` | `true` | **Server-only** (never `NEXT_PUBLIC_`) |

### Behaviour when `MIRORI_PREVIEW_MODE=true`

- Demonstration fixtures render only while no Sanity project is connected. With Sanity connected, only real content shows.
- `robots.txt` disallows all crawlers; page metadata is `noindex,nofollow`.
- Enquiry endpoints still **do not** fake email delivery.
- Turnstile still fails closed when secrets are missing (no security bypass).

### Behaviour when the flag is unset (default)

- Production expects published Sanity content.
- `MIRORI_USE_DEV_FIXTURES` alone **never** enables fixtures in production.
- Missing Sanity → controlled empty states, not a hard crash.

### Disable preview after Sanity is connected

1. In Vercel → Project → Settings → Environment Variables, **remove** `MIRORI_PREVIEW_MODE` (or set it to `false`).
2. Add Sanity variables (section B below).
3. Redeploy Production / Preview.
4. Confirm pages load CMS content and `/robots.txt` allows indexing again (when you are ready for SEO).

Local development remains:

```bash
MIRORI_USE_DEV_FIXTURES=true
```

(with `NODE_ENV=development` via `pnpm dev`).

---

## 3. Environment variable checklist

Legend: **Preview?** = needed for the initial client-preview deploy · **Secret?** = keep server-only · **Vercel?** = set in the Vercel project UI

### A. Required for initial preview deployment

| Name | Purpose | Preview? | Secret? | Where to get it | Vercel? |
| --- | --- | --- | --- | --- | --- |
| `MIRORI_PREVIEW_MODE` | Enable demonstration fixtures without Sanity | **Yes** (`true`) | No (but server-only) | Set manually | **Yes** |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin for metadata/sitemap | Recommended | No | After first deploy: `https://<project>.vercel.app` | Yes |

No Sanity / Resend / R2 / Turnstile / GA keys are required for a visual preview.

### B. Required when connecting Sanity

| Name | Purpose | Preview? | Secret? | Where to get it | Vercel? |
| --- | --- | --- | --- | --- | --- |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Sanity project id | No | No | [sanity.io/manage](https://www.sanity.io/manage) | Yes |
| `NEXT_PUBLIC_SANITY_DATASET` | Dataset name (usually `production`) | No | No | Sanity project | Yes |
| `NEXT_PUBLIC_SANITY_API_VERSION` | GROQ API version | No | No | Default `2025-01-01` | Optional |
| `SANITY_API_READ_TOKEN` | Draft / presentation reads | No | **Yes** | Sanity API tokens | Yes (Preview/Prod as needed) |
| `SANITY_API_WRITE_TOKEN` | Server writes (if used) | No | **Yes** | Sanity API tokens | Only if write paths ship |
| `SANITY_REVALIDATE_SECRET` | On-demand revalidation + draft enable | No | **Yes** | Generate a long random secret | Yes |

### C. Required when connecting Resend

| Name | Purpose | Preview? | Secret? | Where to get it | Vercel? |
| --- | --- | --- | --- | --- | --- |
| `RESEND_API_KEY` | Send enquiry emails | No | **Yes** | [resend.com](https://resend.com) | Yes |
| `ENQUIRY_TO_EMAIL` | Inbox for Mirori | No | No* | Client business inbox | Yes |
| `ENQUIRY_FROM_EMAIL` | Verified sender | No | No* | Resend verified domain | Yes |

\*Not cryptographic secrets, but treat as sensitive operational config.

Legacy alias: `EMAIL_API_KEY` (prefer `RESEND_API_KEY`).

### D. Required when connecting Cloudflare R2

| Name | Purpose | Preview? | Secret? | Where to get it | Vercel? |
| --- | --- | --- | --- | --- | --- |
| `R2_BUCKET_NAME` | Bucket name | No | No | Cloudflare dashboard | Yes |
| `R2_ACCOUNT_ID` | Account id | No | No | Cloudflare | Yes |
| `R2_ACCESS_KEY_ID` | S3 API access key | No | **Yes** | R2 API tokens | Yes |
| `R2_SECRET_ACCESS_KEY` | S3 API secret | No | **Yes** | R2 API tokens | Yes |
| `R2_S3_ENDPOINT` | S3-compatible endpoint | No | No | Cloudflare R2 docs | Yes |
| `R2_PUBLIC_BASE_URL` | Public media base URL | No | No | Client media domain plan | Yes |
| `NEXT_PUBLIC_R2_PUBLIC_HOSTNAME` | `next/image` remotePatterns host | No | No | Hostname only | Yes |

### E. Required for analytics and cookie consent

| Name | Purpose | Preview? | Secret? | Where to get it | Vercel? |
| --- | --- | --- | --- | --- | --- |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | GA4 (loads only after analytics consent) | No | No | Google Analytics | Optional for preview |

Cookie consent UI works without GA; analytics scripts stay gated.

### F. Optional third-party integrations

| Name | Purpose | Preview? | Secret? | Where to get it | Vercel? |
| --- | --- | --- | --- | --- | --- |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Turnstile widget | No | No | Cloudflare Turnstile | When enabling live forms |
| `TURNSTILE_SECRET_KEY` | Server verification | No | **Yes** | Cloudflare Turnstile | When enabling live forms |
| `MIRORI_INTEGRATION_API_KEY` | External enquiry API Bearer key | No | **Yes** | Generate securely | If external API used |
| `MIRORI_ENQUIRY_WEBHOOK_URL` | Outbound enquiry webhook | No | No* | Client/integration URL | Optional |
| `MIRORI_WEBHOOK_SECRET` | Webhook HMAC secret; nothing is sent without it | No | **Yes** | Generate securely | Optional |

---

## 4. Vercel setup instructions (Hobby)

1. Sign in at [vercel.com](https://vercel.com) (Hobby is enough).
2. **Add New… → Project** → **Import** the GitHub repository  
   `https://github.com/websiteshub9-coder/mirori.git`
3. Select branch: **`main`**
4. Framework Preset: **Next.js** (repo `vercel.json` forces this)
5. Root Directory: **`.`** (repository root)
6. Install Command: leave default (`pnpm install` — Vercel reads `packageManager`)
7. Build Command: `pnpm build` (default)
8. Output Directory: leave **empty / not overridden** — must **not** be `dist`
   (Next.js publishes via the Next builder / `.next`, not a static `dist` folder)
9. Node.js: use the version Vercel accepts for this account (repo pins `engines.node` to `26.x`)

If a previous import set Output Directory to `dist`, open **Project Settings →
Build & Development Settings**, turn **off** the Output Directory override
(or clear the value), ensure Framework is Next.js, then Redeploy.

### Environment variables for client preview

Add for **Production** (and Preview if you use PR deploys):

```text
MIRORI_PREVIEW_MODE=true
NEXT_PUBLIC_SITE_URL=https://YOUR-PROJECT.vercel.app
```

You can set `NEXT_PUBLIC_SITE_URL` after the first deploy once the `.vercel.app` hostname is known, then redeploy.

Do **not** invent Sanity/Resend/R2 keys. Do **not** attach `mirori.co.uk` yet.

---

## 5. Deployment procedure

1. Ensure `main` contains the deployment-ready commit and is pushed to GitHub.
2. In Vercel, click **Deploy**.
3. Wait for the build log: install → typecheck-free `next build` → success.
4. Open the deployment → copy the public URL (e.g. `https://mirori-….vercel.app`).
5. Smoke-test routes listed in §6.
6. Future pushes to `main` auto-redeploy Production when the GitHub integration is connected.

### Manual redeploy

Vercel → Deployments → ⋮ on latest → **Redeploy**.

---

## 6. How to test the public URL

Check at desktop and mobile widths:

- `/` homepage (services panels, marquee, orbit, gallery, why Mirori, testimonials, enquiry)
- Header + hamburger navigation
- Service pages, `/equipment`, `/gallery`, `/about`, `/reviews`, `/faq`, `/blog`, `/contact`, locations, legal
- Footer + WhatsApp float (when fixture contact links exist)
- Cookie consent banner
- Direct URL loads (no client-router-only pages)
- `/robots.txt` should disallow `/` while preview mode is on
- Contact form remains visible; submission should **not** claim success without Resend

Browser console: no missing font/CSS/hydration errors from first-party assets.

---

## 7. Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Blank homepage with “content is not available” | Preview flag missing and Sanity unset | Set `MIRORI_PREVIEW_MODE=true` and redeploy |
| Build fails on Sanity fetch | Bad project id / network | Clear Sanity vars for preview-only, or fix credentials |
| Enquiry returns 503 | Resend/Turnstile not configured | Expected in preview; connect section C + Turnstile later |
| Form says it is “temporarily unavailable” | `TURNSTILE_SECRET_KEY` missing, wrong or a test key | Set the real key, redeploy, then check the `[turnstile]` line in the logs |
| No spam check appears on the form | `NEXT_PUBLIC_TURNSTILE_SITE_KEY` was not set when the site was built | Set it, then redeploy |
| “The spam check could not run” (Turnstile error 110200) | Hostname not allowed for the widget | Add the hostname in Cloudflare → Turnstile → widget settings |
| Enquiry returns 429 `cooldown` | Second enquiry within 30 seconds | Expected; wait and resend |
| Images 400 from `next/image` | Remote host not in `remotePatterns` | Local fixture images use `/…` paths; R2 needs `NEXT_PUBLIC_R2_PUBLIC_HOSTNAME` |
| Git push 403 | GitHub account lacks write access to `websiteshub9-coder/mirori` | Grant access or push from an authorized account |

---

## 8. Switch from fixtures to real Sanity content

1. Create/configure Sanity project; publish Homepage + chrome + pages.
2. Set section B variables in Vercel.
3. Remove `MIRORI_PREVIEW_MODE`.
4. Redeploy and verify CMS-driven sections.
5. Only then plan domain cutover (separate approval).

---

## 9. Enable real integrations later

| Integration | When | Notes |
| --- | --- | --- |
| Sanity | Before calling preview “production content” | Remove preview flag after publish |
| Resend | Before accepting real enquiries | Without keys, API returns controlled errors |
| Turnstile (free plan) | Before public live forms | Set both keys and allow the site's hostnames; the form refuses enquiries without them |
| Cloudflare R2 | Media migration phase | Do not use Sanity CDN as primary media |
| GA4 | After consent copy approved | Consent-gated loader already exists |

---

## Related docs

- `docs/deployment/environment-variables.md` — shorter env index
- `docs/deployment/vercel-setup.md` — Phase-1 hosting notes
- `docs/cms/connect-sanity.md` — Sanity connection
- `.env.example` — committed template (no secrets)
