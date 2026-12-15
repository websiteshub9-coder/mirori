# Connect the Sanity project

Mirori’s website is already wired to Sanity. Use this checklist to finish credentials, seed content, and verify editing.

## Current project

| Setting | Value |
| --- | --- |
| Project ID | `cvubs1pr` |
| Dataset | `production` |
| Studio | `/studio` |
| API version | `2025-01-01` (override with `NEXT_PUBLIC_SANITY_API_VERSION`) |

## Environment variables

Copy `.env.example` → `.env.local` (or keep your existing file). Required keys:

```bash
NEXT_PUBLIC_SANITY_PROJECT_ID=cvubs1pr
NEXT_PUBLIC_SANITY_DATASET=production
NEXT_PUBLIC_SANITY_API_VERSION=2025-01-01
NEXT_PUBLIC_SITE_URL=http://localhost:3000
SANITY_API_READ_TOKEN=...          # Viewer — drafts/preview (server-only)
SANITY_API_WRITE_TOKEN=...         # Editor — only for seed/scripts (server-only)
SANITY_REVALIDATE_SECRET=...       # Webhook + manual revalidate secret
```

Rules:

- Never use `NEXT_PUBLIC_` for tokens.
- Never commit `.env.local`.
- Run `pnpm sanity:ensure-env` to append missing non-secret defaults / generate a local revalidate secret without overwriting existing values.

## Tokens

In [Sanity Manage](https://www.sanity.io/manage/project/cvubs1pr) → API → Tokens:

| Token | Access | Env var |
| --- | --- | --- |
| Viewer | Read published + drafts | `SANITY_API_READ_TOKEN` |
| Editor | Create/update documents (seed only) | `SANITY_API_WRITE_TOKEN` |

## CORS / Studio hosts (required before Studio login works)

Until localhost is allow-listed, `/studio` shows **Connect this Studio to your project** / **Add CORS origin**.

In [Sanity Manage → cvubs1pr → API → CORS origins](https://www.sanity.io/manage/project/cvubs1pr/api#cors):

1. Add `http://localhost:3000` (allow credentials)
2. Add your Vercel preview URL and production domain when deploying
3. Reload `/studio` and sign in (Google / GitHub / email)

## Seed / migrate content (idempotent)

With an Editor write token in `.env.local`:

```bash
pnpm sanity:seed -- --dry-run
pnpm sanity:seed
node scripts/verify-sanity-content.mjs
```

Uploads fixture images to Sanity assets, creates missing singletons (including a fully populated **Mirori Homepage** with sections), services, gallery, equipment, FAQs, locations, and draft legal shells. Never overwrites non-empty existing documents. Demo testimonials stay as drafts / pending. Demo blog posts stay unpublished.

Client editing walkthrough: [client-editing-guide.md](./client-editing-guide.md).

## Verify Studio

```bash
pnpm dev
```

Open `http://localhost:3000/studio`, sign in with a Sanity account that has project access, then:

1. Open **Homepage** → change a section heading → Publish
2. Open the public site `/` and confirm the new heading
3. Edit a **Service** short description → Publish → check `/experiences/...`
4. Add a **Gallery item** with approval **Approved** → check `/gallery/`
5. Add a **Testimonial** with approval **Approved** → check homepage / `/reviews/`
6. Edit **Navigation** or **Footer** → confirm chrome updates

## Draft preview

1. In Studio, use **Presentation** (or leave a document unpublished)
2. Draft enable route: `/api/draft-mode/enable` (Presentation supplies the Sanity preview secret)
3. Disable: `/api/draft-mode/disable`
4. Public visitors must never see draft documents

## Cache revalidation

**Local development:** published Sanity reads skip the Next.js Data Cache (`cache: "no-store"`). Studio also notifies `/api/studio/revalidate` after mutations, so Publish → refresh should show new copy without restarting `next dev`.

**Production (Vercel):** configure a Sanity webhook so publishes invalidate tagged caches:

- URL: `https://YOUR_DOMAIN/api/webhooks/sanity`
- Secret header: `x-sanity-webhook-secret: <SANITY_REVALIDATE_SECRET>` (or `?secret=` / Bearer)
- Trigger: create / update / delete for content types you edit
- Filter (recommended): include `_type` in the webhook projection

Manual revalidate: `POST /api/revalidate` or `pnpm sanity:revalidate-home` with the same secret.

If Studio shows a published heading but localhost still shows an older value, run `pnpm sanity:revalidate-home` once, then hard-refresh. Do not leave `MIRORI_USE_DEV_FIXTURES=true` when testing live CMS content.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Studio shows “not connected” | `NEXT_PUBLIC_SANITY_PROJECT_ID` |
| Pages empty in production | Publish documents; confirm fixtures flags are off |
| Drafts visible publicly | Must not set draft mode for anonymous users; check CDN perspective |
| Images broken | Prefer Sanity upload in `mediaRef`; `cdn.sanity.io` is allow-listed |
| Webhook 401/503 | `SANITY_REVALIDATE_SECRET` set in Vercel + Sanity webhook |

## Still client-owned after seed

- Hero / gallery / portrait images
- Approved real testimonials only
- Equipment catalogue items
- Blog posts
- Counsel-approved legal copy
- Final pricing labels (leave POA until approved)
